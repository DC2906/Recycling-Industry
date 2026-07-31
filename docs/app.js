let allLocations = [];
let map;
let markerClusterGroup;
let markerMap = new Map();

document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    initMap();
    loadDataset();
    setupEventListeners();
});

function initMap() {
    // Center map over Australia
    map = L.map('map', {
        center: [-26.5, 134.0],
        zoom: 4,
        zoomControl: true
    });

    // Dark tile layer (CartoDB Dark Matter)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(map);

    markerClusterGroup = L.markerClusterGroup({
        chunkedLoading: true,
        maxClusterRadius: 40,
        spiderfyOnMaxZoom: true
    });
    map.addLayer(markerClusterGroup);
}

function loadDataset() {
    fetch('all_locations.json')
        .then(res => res.json())
        .then(data => {
            allLocations = data;
            updateDashboard();
        })
        .catch(err => {
            console.error("Failed to load dataset:", err);
        });
}

function createCustomIcon(company) {
    let color = '#38bdf8';
    if (company === 'Cleanaway') color = '#10b981';
    if (company === 'Visy') color = '#f59e0b';
    if (company === 'Re.Group') color = '#06b6d4';

    const svgIcon = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="24" height="36">
        <path d="M12 0 C5.37 0 0 5.37 0 12 C0 21 12 36 12 36 C12 36 24 21 24 12 C24 5.37 18.63 0 12 0 Z" fill="${color}" stroke="#ffffff" stroke-width="1.5"/>
        <circle cx="12" cy="12" r="5" fill="#1e293b"/>
    </svg>`;

    return L.divIcon({
        className: 'custom-map-pin',
        html: svgIcon,
        iconSize: [24, 36],
        iconAnchor: [12, 36],
        popupAnchor: [0, -32]
    });
}

function updateDashboard() {
    const searchVal = document.getElementById('search-input').value.toLowerCase().trim();
    const selectedCompany = Array.from(document.querySelectorAll('.company-toggles input:checked')).map(cb => cb.value);
    const selectedOp = document.getElementById('optype-select').value;

    const filtered = allLocations.filter(loc => {
        // Company Filter
        if (!selectedCompany.includes(loc.company)) return false;

        // Operation Type Filter
        if (selectedOp !== 'ALL' && loc.operation_type !== selectedOp) return false;

        // Search Filter
        if (searchVal) {
            const matchName = loc.facility_name.toLowerCase().includes(searchVal);
            const matchAddr = loc.address.toLowerCase().includes(searchVal);
            const matchOp = loc.operation_type.toLowerCase().includes(searchVal);
            if (!matchName && !matchAddr && !matchOp) return false;
        }

        return true;
    });

    // Update Stats
    document.getElementById('kpi-total').textContent = filtered.length;
    document.getElementById('match-count').textContent = filtered.length;

    let cleanawayCount = 0, visyCount = 0, regroupCount = 0;
    filtered.forEach(f => {
        if (f.company === 'Cleanaway') cleanawayCount++;
        if (f.company === 'Visy') visyCount++;
        if (f.company === 'Re.Group') regroupCount++;
    });

    document.getElementById('kpi-cleanaway').textContent = cleanawayCount;
    document.getElementById('kpi-visy').textContent = visyCount;
    document.getElementById('kpi-regroup').textContent = regroupCount;

    // Render Markers
    markerClusterGroup.clearLayers();
    markerMap.clear();

    filtered.forEach((loc, idx) => {
        if (loc.latitude && loc.longitude) {
            const icon = createCustomIcon(loc.company);
            const marker = L.marker([loc.latitude, loc.longitude], { icon: icon });

            const popupContent = `
                <div class="popup-container">
                    <span class="popup-tag ${loc.company}">${loc.company}</span>
                    <div class="popup-title">${loc.facility_name}</div>
                    <div class="popup-op">${loc.operation_type}</div>
                    <div class="popup-addr">${loc.address}</div>
                    ${loc.google_maps_url ? `<a href="${loc.google_maps_url}" target="_blank" class="popup-btn">Get Directions</a>` : ''}
                </div>
            `;

            marker.bindPopup(popupContent);
            markerClusterGroup.addLayer(marker);
            markerMap.set(idx, marker);
        }
    });

    // Render Sidebar List
    renderLocationList(filtered);
}

function renderLocationList(locations) {
    const container = document.getElementById('location-list');
    container.innerHTML = '';

    if (locations.length === 0) {
        container.innerHTML = `<div style="text-align: center; color: #94a3b8; padding: 2rem 0; font-size: 0.85rem;">No facilities match the active filters.</div>`;
        return;
    }

    // Limit list rendering to top 150 for rendering performance
    const renderLimit = Math.min(locations.length, 150);

    for (let i = 0; i < renderLimit; i++) {
        const loc = locations[i];
        const card = document.createElement('div');
        card.className = 'location-card-item';
        card.innerHTML = `
            <div class="card-top">
                <span class="card-title">${loc.facility_name}</span>
                <span class="comp-pill ${loc.company}">${loc.company}</span>
            </div>
            <div class="card-optype">${loc.operation_type}</div>
            <div class="card-address"><i data-lucide="map-pin" style="width:12px;height:12px;"></i> ${loc.address}</div>
        `;

        card.addEventListener('click', () => {
            if (loc.latitude && loc.longitude) {
                map.flyTo([loc.latitude, loc.longitude], 13, { duration: 1.2 });
                const marker = markerMap.get(i);
                if (marker) {
                    markerClusterGroup.zoomToShowLayer(marker, () => {
                        marker.openPopup();
                    });
                }
            }
        });

        container.appendChild(card);
    }

    lucide.createIcons();
}

function setupEventListeners() {
    // Search input
    document.getElementById('search-input').addEventListener('input', updateDashboard);

    // Company checkbox toggles
    document.querySelectorAll('.company-toggles input').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const btn = e.target.closest('.toggle-btn');
            if (e.target.checked) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
            updateDashboard();
        });
    });

    // Operation select
    document.getElementById('optype-select').addEventListener('change', updateDashboard);

    // Reset view button
    document.getElementById('reset-view-btn').addEventListener('click', () => {
        map.flyTo([-26.5, 134.0], 4);
    });
}
