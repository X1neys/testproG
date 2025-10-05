// ORIGINAL VER

/**
 * SmileSpots Frontend JavaScript
 * Handles UI interactions and Leaflet map integration
 */

// Global variables
let map = null;
let userLocation = null;
let markersGroup = null;
let userMarker = null; // marker for live tracking
let watchId = null;    // id returned by geolocation.watchPosition

// jQuery document ready
$(document).ready(function() {
    console.log('SmileSpots initialized');
    
    // Initialize components
    initializeMap();
    bindEventListeners();
    
    // NEW: auto-detect location immediately on load and start live tracking
    autoDetectUserLocation();
    startLiveLocationTracking();
    
    loadMarkersFromDatabase();
    /**
 * Load restaurant markers from the database
 */
function loadMarkersFromDatabase() {
    $.ajax({
        url: 'get_markers.php', // your php endpoint
        type: 'GET',
        dataType: 'json',
        success: function(response) {
            console.log('Markers loaded:', response);
            if (Array.isArray(response)) {
                response.forEach(marker => {
                    const leafletMarker = L.marker([marker.latitude, marker.longitude])
                        .bindPopup(`
                            <div class="marker-popup">
                                <h3>${marker.name}</h3>
                                <p>Type: ${marker.type}</p>
                            </div>
                        `);
                    markersGroup.addLayer(leafletMarker);
                });
            }
        },
        error: function(xhr, status, error) {
            console.error('Error loading markers:', error);
        }
    });
}

/**
 * Add a new marker and save it to the database
 */
function addNewMarker(lat, lng, name, type) {
    // add immediately to map
    const newMarker = L.marker([lat, lng])
        .bindPopup(`<h3>${name}</h3><p>Type: ${type}</p>`)
        .addTo(markersGroup);

    // save to database
    $.ajax({
        url: 'save_marker.php',
        type: 'POST',
        data: {
            latitude: lat,
            longitude: lng,
            name: name,
            type: type
        },
        success: function(res) {
            console.log('Marker saved:', res);
        },
        error: function(xhr, status, error) {
            console.error('Error saving marker:', error);
        }
    });
}



});




/**
 * Initialize Leaflet Map
 */
function initializeMap() {
    try {
        // Default location: Bacolod City (popular tourist destination)
        const defaultLat = 10.6765;
        const defaultLng = 122.9509;
        
        // Initialize map
        map = L.map('map', {
            minZoom: 12,
            maxZoom: 18
        }).setView([defaultLat, defaultLng], 13);
        
        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);
        
        // Approximate Bacolod City border (based on reference map)
        const bacolodBorder = L.polygon([
            [10.825, 122.880], // northwest - near Banago/Talisay
            [10.825, 123.020], // northeast - Granada/Alangilan
            [10.580, 123.020], // southeast - Felisa/Mansilingan
            [10.580, 122.880]  // southwest - Sum-ag/Punta-Taytay
        ], {
            color: '#3A86FF',
            weight: 3,
            opacity: 0.9,
            fillOpacity: 0.1
        }).addTo(map);

        // Restrict user from moving outside Bacolod’s borders
        // (kept as comment for now — implement if you want strict bounds)

        // Initialize markers group for easy management
        markersGroup = L.layerGroup().addTo(map);
        
        // Hide loading indicator (if present)
        $('#mapLoading').addClass('hidden');
        
        // Add some placeholder markers
        addPlaceholderMarkers();
        
        console.log('Map initialized successfully');
        
    } catch (error) {
        console.error('Error initializing map:', error);
        showMapError();
    }
}

/**
 * Add placeholder markers to demonstrate functionality
 */
function addPlaceholderMarkers() {
    const placeholderLocations = [
        { lat: 10.6765, lng: 122.9509, name: "Cafe Felicia", type: "Filipino" },
        { lat: 10.6900, lng: 122.9580, name: "Manokan Country", type: "Filipino" },
        { lat: 10.6800, lng: 122.9600, name: "21 Restaurant", type: "Western" },
        { lat: 10.6850, lng: 122.9450, name: "Cafe Bob’s", type: "Cafe" },
        { lat: 10.6700, lng: 122.9350, name: "Vikings Bacolod", type: "Buffet" },
        { lat: 10.7050, lng: 122.9800, name: "Granada Grill", type: "BBQ" }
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
    if (isOpen) icon.removeClass('fa-bars').addClass('fa-times');
    else icon.removeClass('fa-times').addClass('fa-bars');
}

/**
 * Request user's current location
 */
function requestUserLocation() {
    const btn = $('#locationBtn');
    const originalContent = btn.html();
    btn.html('<i class="fas fa-spinner fa-spin"></i> Getting Location...').prop('disabled', true);
    
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                if (map) {
                    map.setView([userLocation.lat, userLocation.lng], 14);
                    // assign to global userMarker so live tracking can reuse it
                    userMarker = L.marker([userLocation.lat, userLocation.lng])
                        .bindPopup('Your Location')
                        .addTo(map);
                    $('#latitude').val(userLocation.lat.toFixed(6));
                    $('#longitude').val(userLocation.lng.toFixed(6));
                }
                btn.html('<i class="fas fa-check"></i> Location Found').removeClass('btn-primary').addClass('btn-success');
                console.log('User location:', userLocation);
                setTimeout(() => {
                    btn.html(originalContent).prop('disabled', false).removeClass('btn-success').addClass('btn-primary');
                }, 2000);
            },
            function(error) {
                console.error('Geolocation error:', error);
                btn.html('<i class="fas fa-exclamation-triangle"></i> Location Denied').removeClass('btn-primary').addClass('btn-danger');
                setTimeout(() => {
                    btn.html(originalContent).prop('disabled', false).removeClass('btn-danger').addClass('btn-primary');
                }, 3000);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
        );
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
        priceRange: $('#priceRange').val(),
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
        alert('Search functionality will be implemented with backend API integration.');
    }, 1500);
}

/**
 * Handle view full map button click
 */
function handleViewFullMap() {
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
 * Handle filter changes for dynamic search
 */
function handleFilterChange() {
    const changedField = $(this);
    console.log(`Filter changed: ${changedField.attr('id')} = ${changedField.val()}`);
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
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), wait);
    };
}

/**
 * Update location count
 */
function updateLocationCount(count = null) {
    if (count !== null) $('#locationCount').text(count);
}

/**
 * Error handling
 */
function showError(message, type = 'error') {
    console.error('Error:', message);
    if (type === 'error') alert(`Error: ${message}`);
}

/**
 * Analytics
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
 * Utils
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
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    },
    deg2rad: function(deg) {
        return deg * (Math.PI / 180);
    },
    formatDistance: function(km) {
        if (km < 1) return `${Math.round(km * 1000)}m`;
        return `${km.toFixed(1)}km`;
    }
};

/**
 * NEW: auto-detect user location (single-shot)
 * uses high-accuracy mode to get a precise fix, updates inputs and map
 */
function autoDetectUserLocation() {
    if (!navigator.geolocation) {
        console.warn('Geolocation not supported by browser.');
        return;
    }

    const options = {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 300000
    };

    navigator.geolocation.getCurrentPosition(
        function (position) {
            userLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };
            
            console.log('Auto-detected location:', userLocation);

            // update inputs
            $('#latitude').val(userLocation.lat.toFixed(6));
            $('#longitude').val(userLocation.lng.toFixed(6));

            // create or update userMarker (global)
            if (!userMarker) {
                userMarker = L.marker([userLocation.lat, userLocation.lng], {
                    icon: L.icon({
                        iconUrl: 'https://cdn-icons-png.flaticon.com/512/64/64113.png',
                        iconSize: [30, 30],
                        iconAnchor: [15, 30]
                    })
                }).addTo(map).bindPopup('📍 You are here');
            } else {
                userMarker.setLatLng([userLocation.lat, userLocation.lng]);
            }

            // center map smoothly
            if (map) {
                map.flyTo([userLocation.lat, userLocation.lng], 15, { duration: 1.5 });
            }
        },
        function (error) {
            console.warn('Auto location error:', error.message);
            // fallback to default location (Bacolod)
            const fallbackLat = 10.6765;
            const fallbackLng = 122.9509;
            if (map) map.setView([fallbackLat, fallbackLng], 13);
        },
        options
    );
}

/**
 * NEW: start live location tracking (watchPosition)
 * updates marker and inputs as position changes
 */
function startLiveLocationTracking() {
    if (!navigator.geolocation) {
        console.warn('Geolocation not supported by browser.');
        return;
    }

    const options = {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 10000
    };

    // clear previous watcher if any
    try {
        if (watchId !== null && typeof navigator.geolocation.clearWatch === 'function') {
            navigator.geolocation.clearWatch(watchId);
            watchId = null;
        }
    } catch (e) {
        console.warn('Error clearing previous watchId', e);
    }

    watchId = navigator.geolocation.watchPosition(
        function (position) {
            const newLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };
            
            userLocation = newLocation;

            // update coordinate inputs
            $('#latitude').val(newLocation.lat.toFixed(6));
            $('#longitude').val(newLocation.lng.toFixed(6));

            // create or update userMarker (global)
            if (!userMarker) {
                userMarker = L.marker([newLocation.lat, newLocation.lng], {
                    icon: L.icon({
                        iconUrl: 'https://cdn-icons-png.flaticon.com/512/64/64113.png',
                        iconSize: [30, 30],
                        iconAnchor: [15, 30]
                    })
                }).addTo(map).bindPopup('📍 You are here');
            } else {
                userMarker.setLatLng([newLocation.lat, newLocation.lng]);
            }

            // smoothly recenter if the map exists
            if (map) {
                // use panTo for smoother continuous movement
                map.panTo([newLocation.lat, newLocation.lng], { animate: true });
            }

            console.log('Updated live location:', newLocation);
        },
        function (error) {
            console.warn('Live tracking error:', error.message);
        },
        options
    );
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { API, Utils };
}
