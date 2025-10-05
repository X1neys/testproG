/**
 * SmileSpots Frontend JavaScript
 * Handles UI interactions and Leaflet map integration
 */

// Global variables
let map = null;
let userLocation = null;
let markersGroup = null;
let userMarker = null; // (new) marker for live tracking

// jQuery document ready
$(document).ready(function() {
    console.log('SmileSpots initialized');
    
    // Initialize components
    initializeMap();
    bindEventListeners();
    
    // TODO: Add any initial data loading or API calls here
});

/**
 * Initialize Leaflet Map
 */
function initializeMap() {
    try {
        // Default location: Bacolod City
        const defaultLat = 10.676;
        const defaultLng = 122.951;
        
        // Initialize map
        map = L.map('map').setView([defaultLat, defaultLng], 12);
        
        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 18
        }).addTo(map);
        
        // Initialize markers group for easy management
        markersGroup = L.layerGroup().addTo(map);
        
        // Hide loading indicator
        $('#mapLoading').addClass('hidden');
        
        // Add some placeholder markers
        addPlaceholderMarkers();
        
        console.log('Map initialized successfully');

        // ===============================
        // EDITED: ADDED BACOLOD OUTLINE HERE
        // ===============================
        const bacolodBoundary = L.polygon([
            [10.761, 122.949], // north (bata / banago)
            [10.756, 122.972],
            [10.743, 122.991],
            [10.725, 123.009], // east (granada)
            [10.701, 123.020],
            [10.678, 123.005], 
            [10.654, 122.991],
            [10.633, 122.970], // south (punta taytay / pahanocoy)
            [10.645, 122.940],
            [10.669, 122.930],
            [10.700, 122.926], // west (singcang / taculing)
            [10.730, 122.931],
            [10.750, 122.940]
        ], {
            color: "red",       // border color
            weight: 3,          // border thickness
            fill: false         // no fill, just outline
        }).addTo(map).bindPopup("Bacolod City Boundary");
        // ===============================
        // END OF EDITED SECTION
        // ===============================

    } catch (error) {
        console.error('Error initializing map:', error);
        showMapError();
    }
}

/**
 * Add placeholder markers to demonstrate functionality
 * TODO: Replace with API data
 */
function addPlaceholderMarkers() {
    const placeholderLocations = [
        { lat: 10.690, lng: 122.962, name: "City Proper Cafe", type: "cafe" },
        { lat: 10.700, lng: 122.975, name: "Manokan Country", type: "restaurant" },
        { lat: 10.720, lng: 122.980, name: "Capitol Lagoon Park", type: "park" },
        { lat: 10.640, lng: 122.940, name: "Punta Taytay Beach", type: "park" }
    ];
    
    placeholderLocations.forEach(location => {
        const marker = L.marker([location.lat, location.lng])
            .bindPopup(`
                <div class="marker-popup">
                    <h3>${location.name}</h3>
                    <p>Type: ${location.type}</p>
                    <button onclick="selectLocation('${location.name}')">Select This Spot</button>
                </div>
            `);
        
        markersGroup.addLayer(marker);
    });
}

/**
 * Handle location selection from marker popup
 * TODO: Integrate with booking/details system
 */
window.selectLocation = function(locationName) {
    console.log(`Selected location: ${locationName}`);
    alert(`You selected: ${locationName}\n\nTODO: Integrate with booking system`);
}

/**
 * Show map error message
 */
function showMapError() {
    $('#mapLoading').html(`
        <i class="fas fa-exclamation-triangle"></i>
        <span>Unable to load map. Please try again later.</span>
    `).removeClass('hidden');
}

/**
 * Bind all event listeners
 */
function bindEventListeners() {
    $('.nav-toggle').on('click', toggleMobileNav);
    $('#locationBtn').on('click', requestUserLocation);
    $('.search-form').on('submit', handleSearchSubmit);
    $('#viewFullMapBtn').on('click', handleViewFullMap);
    $('#latitude, #longitude').on('input', debounce(handleCoordinateChange, 500));
    $('.form-select').on('change', handleFilterChange);
    $(document).on('click', function(e) {
        if (!$(e.target).closest('.nav').length) {
            $('.nav-list').removeClass('active');
        }
    });
    $('.nav-toggle').on('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleMobileNav();
        }
    });
}

/**
 * Toggle mobile navigation
 */
function toggleMobileNav() {
    $('.nav-list').toggleClass('active');
    const isOpen = $('.nav-list').hasClass('active');
    $('.nav-toggle').attr('aria-expanded', isOpen);
    const icon = $('.nav-toggle i');
    if (isOpen) {
        icon.removeClass('fa-bars').addClass('fa-times');
    } else {
        icon.removeClass('fa-times').addClass('fa-bars');
    }
}

/**
 * Request user's current location
 */
function requestUserLocation() {
    const btn = $('#locationBtn');
    const originalContent = btn.html();
    btn.html('<i class="fas fa-spinner fa-spin"></i> Getting Location...').prop('disabled', true);
    
    if (navigator.geolocation) {
////////////////////////////////////////////////////////////////////////////////////////
// continuous location updates using watchPosition
        navigator.geolocation.watchPosition(
            function(position) {
                userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };

                // update map marker continuously
                if (userMarker) {
                    userMarker.setLatLng([userLocation.lat, userLocation.lng]);
                } else {
                    userMarker = L.marker([userLocation.lat, userLocation.lng])
                        .bindPopup('Your Location')
                        .addTo(map)
                        .openPopup();
                }

                // update inputs
                $('#latitude').val(userLocation.lat.toFixed(6));
                $('#longitude').val(userLocation.lng.toFixed(6));

                // center map to user
                map.setView([userLocation.lat, userLocation.lng], 14);

                btn.html('<i class="fas fa-check"></i> Location Tracking').removeClass('btn-primary').addClass('btn-success');
            },
            function(error) {
                console.error('Geolocation error:', error);
                btn.html('<i class="fas fa-exclamation-triangle"></i> Location Denied').removeClass('btn-primary').addClass('btn-danger');
                setTimeout(() => {
                    btn.html(originalContent).prop('disabled', false).removeClass('btn-danger').addClass('btn-primary');
                }, 3000);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 1000
            }
        );
////////////////////////////////////////////////////////////////////////////////////////
    } else {
        btn.html('<i class="fas fa-exclamation-triangle"></i> Not Supported').removeClass('btn-primary').addClass('btn-warning');
        setTimeout(() => {
            btn.html(originalContent).prop('disabled', false).removeClass('btn-warning').addClass('btn-primary');
        }, 3000);
    }
}

/**
 * Handle search form submission
 */
function handleSearchSubmit(e) {
    e.preventDefault();
    const formData = {
        spotType: $('#spotType').val(),
        distance: $('#distance').val(),
        openNow: $('#openNow').val(),
        // priceRange removed
        amenities: $('#amenities').val(),
        vibe: $('#vibe').val(),
        latitude: $('#latitude').val(),
        longitude: $('#longitude').val()
    };
    console.log('Search form submitted:', formData);
    const searchBtn = $('.search-btn');
    const originalContent = searchBtn.html();
    searchBtn.html('<i class="fas fa-spinner fa-spin"></i> Searching...').prop('disabled', true);
    setTimeout(() => {
        searchBtn.html(originalContent).prop('disabled', false);
        console.log('Search completed (simulated)');
        alert('Search functionality will be implemented with backend API integration.');
    }, 1500);
}

/**
 * Handle view full map button click
 */
function handleViewFullMap() {
    console.log('View full map clicked');
    alert('Full map view will be implemented based on UX requirements.');
}

/**
 * Handle coordinate input changes
 */
function handleCoordinateChange() {
    const lat = parseFloat($('#latitude').val());
    const lng = parseFloat($('#longitude').val());
    if (isValidCoordinate(lat, lng)) {
        if (map) {
            map.setView([lat, lng], 14);
            console.log(`Map updated to coordinates: ${lat}, ${lng}`);
        }
    }
}

/**
 * Handle filter changes
 */
function handleFilterChange() {
    const changedField = $(this);
    const value = changedField.val();
    const fieldName = changedField.attr('id');
    console.log(`Filter changed: ${fieldName} = ${value}`);
}

/**
 * Validate coordinate values
 */
function isValidCoordinate(lat, lng) {
    return !isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

/**
 * Debounce function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Update location count display
 */
function updateLocationCount(count = null) {
    if (count !== null) {
        $('#locationCount').text(count);
    }
}

/**
 * Error handling
 */
function showError(message, type = 'error') {
    console.error('Error:', message);
    if (type === 'error') {
        alert(`Error: ${message}`);
    }
}

/**
 * Analytics tracking
 */
function trackEvent(eventName, properties = {}) {
    console.log('Analytics event:', eventName, properties);
}

/**
 * API Helper Functions
 */
const API = {
    baseUrl: '/api/v1',
    search: function(params) {
        console.log('API search called with:', params);
    },
    getLocation: function(id) {
        console.log('API getLocation called with ID:', id);
    },
    getNearbyLocations: function(lat, lng, radius) {
        console.log('API getNearbyLocations called:', { lat, lng, radius });
    }
};

/**
 * Utility functions
 */
const Utils = {
    formatCoordinate: function(coord, precision = 4) {
        return parseFloat(coord).toFixed(precision);
    },
    calculateDistance: function(lat1, lon1, lat2, lon2) {
        const R = 6371;
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    },
    deg2rad: function(deg) {
        return deg * (Math.PI/180);
    },
    formatDistance: function(km) {
        if (km < 1) {
            return `${Math.round(km * 1000)}m`;
        }
        return `${km.toFixed(1)}km`;
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { API, Utils };
}
