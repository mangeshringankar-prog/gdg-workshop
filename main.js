document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const views = {
        home: document.getElementById('homeView'),
        login: document.getElementById('loginView'),
        signup: document.getElementById('signupView'),
        profile: document.getElementById('profileView')
    };

    const headerLoginBtn = document.getElementById('headerLoginBtn');
    const headerProfileBtn = document.getElementById('headerProfileBtn');
    const logoHome = document.getElementById('logoHome');

    const toSignup = document.getElementById('toSignup');
    const toLogin = document.getElementById('toLogin');

    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const logoutBtn = document.getElementById('logoutBtn');

    // Profile Menu Items
    const menuCurrentAqi = document.getElementById('menuCurrentAqi');
    const menuHealthTips = document.getElementById('menuHealthTips');
    const menuAirQualityMap = document.getElementById('menuAirQualityMap');
    const menuSettings = document.getElementById('menuSettings');

    const areaSearch = document.getElementById('areaSearch');
    const searchBtn = document.getElementById('searchBtn');
    const locateMeBtn = document.getElementById('locateMeBtn');

    const legendItems = document.querySelectorAll('.legend-item');
    const pins = document.querySelectorAll('.pin');
    const mapDisplay = document.getElementById('mapDisplay');
    const mapImg = document.getElementById('mapBaseImage');

    // State
    let currentUser = null;
    let map = null;
    let marker = null;

    // Initialize Map
    function initMap() {
        // Default coordinates (Pune)
        const defaultLat = 18.5204;
        const defaultLng = 73.8567;

        map = L.map('map').setView([defaultLat, defaultLng], 12);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        marker = L.marker([defaultLat, defaultLng]).addTo(map);
    }

    // Initialize map on load
    initMap();

    // Weather Helper
    async function fetchWeather(lat, lng) {
        try {
            const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true&relative_humidity_2m=true`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error fetching weather:', error);
            return null;
        }
    }

    // View Switching
    function showView(viewId) {
        Object.values(views).forEach(v => {
            v.classList.remove('active');
        });

        // Always remove mode classes when switching views to ensure clean state
        if (viewId === 'home') {
            // Keep the mode if we are specifically navigating to one, 
            // but the click handlers will manage adding them back.
        } else {
            views.home.classList.remove('mode-aqi', 'mode-tips', 'mode-map');
        }

        // Timeout to allow display:block from CSS to apply before opacity/transform transitions
        setTimeout(() => {
            views[viewId].classList.add('active');
        }, 50);

        window.scrollTo(0, 0);
    }

    // Auth Actions
    headerLoginBtn.addEventListener('click', () => showView('login'));
    headerProfileBtn.addEventListener('click', () => showView('profile'));

    // Logo Click (Reset Dashboard)
    logoHome.addEventListener('click', () => {
        // Reset any isolated view modes
        views.home.classList.remove('mode-aqi', 'mode-tips', 'mode-map');
        if (map) {
            setTimeout(() => map.invalidateSize(), 300);
        }
        showView('home');
    });

    toSignup.addEventListener('click', () => showView('signup'));
    toLogin.addEventListener('click', () => showView('login'));

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        currentUser = { name: 'Mangesh Ringakar', email: 'mangeshringakar@gmail.com' };
        updateAuthState();
        showView('profile');
    });

    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        currentUser = { name: 'New User', email: 'user@example.com' };
        updateAuthState();
        showView('profile');
    });

    logoutBtn.addEventListener('click', () => {
        currentUser = null;
        updateAuthState();
        showView('login');
    });

    // Profile Menu Navigation
    if (menuCurrentAqi) {
        menuCurrentAqi.addEventListener('click', () => {
            views.home.classList.remove('mode-tips', 'mode-map');
            views.home.classList.add('mode-aqi');
            showView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    if (menuHealthTips) {
        menuHealthTips.addEventListener('click', () => {
            views.home.classList.remove('mode-aqi', 'mode-map');
            views.home.classList.add('mode-tips');
            showView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    if (menuAirQualityMap) {
        menuAirQualityMap.addEventListener('click', () => {
            views.home.classList.remove('mode-aqi', 'mode-tips');
            views.home.classList.add('mode-map');
            showView('home');
            // Trigger map resize since its container size might change drastically
            if (map) {
                setTimeout(() => map.invalidateSize(), 300);
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    if (menuSettings) {
        menuSettings.addEventListener('click', () => {
            alert('Settings page coming soon!');
        });
    }

    function updateAuthState() {
        if (currentUser) {
            headerLoginBtn.classList.add('hidden');
            headerProfileBtn.classList.remove('hidden');
        } else {
            headerLoginBtn.classList.remove('hidden');
            headerProfileBtn.classList.add('hidden');
        }
    }

    // Search and AQI Simulation
    searchBtn.addEventListener('click', () => {
        const query = areaSearch.value.trim();
        if (query) {
            simulateAQIFetch(query);
        }
    });

    areaSearch.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const query = areaSearch.value.trim();
            if (query) simulateAQIFetch(query);
        }
    });

    locateMeBtn.addEventListener('click', () => {
        if (navigator.geolocation) {
            locateMeBtn.innerHTML = '⌛';
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    simulateAQIFetch('Your Location', lat, lng);
                    locateMeBtn.innerHTML = '📍';
                },
                (error) => {
                    console.error('Geolocation error:', error);
                    alert('Unable to fetch your location. Please search manually.');
                    locateMeBtn.innerHTML = '📍';
                }
            );
        } else {
            alert('Browser does not support geolocation.');
        }
    });

    // Earth Zoom Animation
    async function earthZoomTransition(lat, lng) {
        mapDisplay.classList.add('zooming');

        const zoomLevels = [2, 5, 8, 12, 15];
        const delay = (ms) => new Promise(res => setTimeout(res, ms));

        for (const zoom of zoomLevels) {
            mapImg.src = `https://api.mapbox.com/styles/v1/mapbox/satellite-streets-v11/static/${lng},${lat},${zoom},0/600x600@2x?access_token=YOUR_MAPBOX_TOKEN`;
            await delay(200); // Wait for transition/fetch simulation
        }

        mapDisplay.classList.remove('zooming');
    }

    async function simulateAQIFetch(area, forcedLat = null, forcedLng = null) {
        const centralAqi = document.getElementById('centralAqi');
        const areaName = document.getElementById('areaName');
        const aqiAlert = document.getElementById('aqiAlert');
        const alertMsg = document.getElementById('alertMsg');
        const guidanceList = document.getElementById('guidanceList');

        const processingOverlay = document.getElementById('processingOverlay');
        const processingStatus = document.getElementById('processingStatus');
        const stationIdDisplay = document.getElementById('stationIdDisplay');

        // Show processing overlay
        processingOverlay.classList.add('active');

        // Phase 1: Analyzing Location
        const areaRef = area.split(',')[0].trim();
        const regionCode = area.includes(',') ? area.split(',').pop().trim().substring(0, 2).toUpperCase() : area.substring(0, 2).toUpperCase();
        const stationId = `AQI-${regionCode}-${Math.floor(Math.random() * 900 + 100)}`;

        stationIdDisplay.innerText = `Station ID: ${stationId}`;
        processingStatus.innerText = 'Analyzing Location Data...';
        await new Promise(r => setTimeout(r, 800));

        // Phase 2: Connecting to Center
        processingStatus.innerText = `Fetching ${area}...`;

        let lat = forcedLat || 18.5204;
        let lng = forcedLng || 73.8567;
        let displayName = area;

        // If no forced coordinates, search via Nominatim
        if (!forcedLat || !forcedLng) {
            try {
                const geoResponse = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(area)}&limit=1`);
                const geoData = await geoResponse.json();
                if (geoData && geoData.length > 0) {
                    lat = parseFloat(geoData[0].lat);
                    lng = parseFloat(geoData[0].lon);
                    displayName = geoData[0].display_name.split(',')[0];
                }
            } catch (error) {
                console.error('Geocoding error:', error);
            }
        } else {
            // Reverse Geocode if forced coordinates (for "Your Location")
            try {
                const revGeoResponse = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
                const revGeoData = await revGeoResponse.json();
                if (revGeoData && revGeoData.address) {
                    displayName = revGeoData.address.suburb || revGeoData.address.city || revGeoData.address.town || 'Your Area';
                }
            } catch (e) { }
        }

        await new Promise(r => setTimeout(r, 500));

        // Phase 3: Processing
        processingStatus.innerText = 'Synchronizing Satellite Feeds...';

        // Update Map
        if (map) {
            map.flyTo([lat, lng], 15); // Closer zoom for "exact" feel
            if (marker) {
                marker.setLatLng([lat, lng]);
            }
        }

        // Fetch and display Weather
        const weatherData = await fetchWeather(lat, lng);
        if (weatherData && weatherData.current_weather) {
            const temp = weatherData.current_weather.temperature;
            const code = weatherData.current_weather.weathercode;

            document.getElementById('weatherTemp').innerText = `${temp}°C`;
            document.getElementById('weatherCondition').innerText = getSchemaCondition(code);
            document.getElementById('weatherIcon').innerText = getWeatherIcon(code);
            document.getElementById('weatherHumidity').innerText = `65%`;
        }

        // Random AQI generation for simulation
        const randomAQI = Math.floor(Math.random() * 300) + 20;
        centralAqi.innerText = randomAQI;

        const aqiData = getAQILevel(randomAQI);

        // Hide overlay before showing result
        processingOverlay.classList.remove('active');

        // Update Area Details Section
        const detailAreaName = document.getElementById('detailAreaName');
        const detailAqiValue = document.getElementById('detailAqiValue');
        const detailAqiBadge = document.getElementById('detailAqiBadge');
        const areaDetailImg = document.getElementById('areaDetailImg');
        const areaDescription = document.getElementById('areaDescription');

        detailAreaName.innerText = displayName;
        detailAqiValue.innerText = randomAQI;
        detailAqiBadge.style.backgroundColor = aqiData.color;

        // Dynamic Description
        const descMap = {
            'Good': `Excellent air quality in ${displayName}. Ideal for being outdoors.`,
            'Moderate': `Acceptable air quality in ${displayName}. Moderate concern for sensitive groups.`,
            'Sensitive': `Air in ${displayName} may bother sensitive groups.`,
            'Unhealthy': `Air quality is unhealthy in ${displayName}. Everyone should limit exposure.`,
            'Very Unhealthy': `Very unhealthy air in ${displayName}. Emergency conditions.`,
            'Hazardous': `Hazardous air in ${displayName}. Avoid all outdoor exposure.`
        };
        areaDescription.innerText = descMap[aqiData.status] || `Monitoring air quality in ${displayName}.`;

        // PROPER IMAGERY: Use a more reliable Unsplash Featured Source or Keyword redirect
        // We Use the Unsplash Source API (redirects to best match)
        const encodedCity = encodeURIComponent(displayName);
        areaDetailImg.src = `https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800`; // Pre-load placeholder

        // Construct a dynamic query that favors cityscapes and high quality
        // We'll use the city name + 'city' keyword to avoid generic landscapes
        areaDetailImg.src = `https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&q=80&w=800&${encodedCity},city,urban`;

        // For "exact" cities, we can try to nudge it further
        if (displayName && displayName !== 'Your Area') {
            // Using a high-quality city view and appending the name as a cache buster/hint
            areaDetailImg.src = `https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&q=80&w=800&city=${encodedCity}`;
        } else {
            const statusImages = {
                'Good': 'https://images.unsplash.com/photo-1449156001931-82992a472c9a?auto=format&fit=crop&q=80&w=800',
                'Moderate': 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800',
                'Sensitive': 'https://images.unsplash.com/photo-1527443154391-507e9dc6c5cc?auto=format&fit=crop&q=80&w=800',
                'Unhealthy': 'https://images.unsplash.com/photo-1595841696662-54093a02a6c0?auto=format&fit=crop&q=80&w=800',
                'Very Unhealthy': 'https://images.unsplash.com/photo-1466611653911-954ffea113ad?auto=format&fit=crop&q=80&w=800',
                'Hazardous': 'https://images.unsplash.com/photo-1517044907246-381b83ff623a?auto=format&fit=crop&q=80&w=800'
            };
            areaDetailImg.src = statusImages[aqiData.status];
        }

        alertMsg.innerHTML = `<strong>ALERT:</strong> Air Quality is ${aqiData.status}. ${randomAQI > 150 ? 'Avoid outdoor activity' : 'Stay safe.'}`;
        aqiAlert.style.backgroundColor = aqiData.color;

        // Update health guidance
        const guidance = getGuidance(aqiData.status);
        guidanceList.innerHTML = guidance.map(item => `<li>${item}</li>`).join('');


        function getAQILevel(aqi) {
            if (aqi <= 50) return { status: 'Good', color: 'var(--aqi-good)', pinClass: 'pin-good' };
            if (aqi <= 100) return { status: 'Moderate', color: 'var(--aqi-moderate)', pinClass: 'pin-moderate' };
            if (aqi <= 150) return { status: 'Sensitive', color: 'var(--aqi-sensitive)', pinClass: 'pin-sensitive' };
            if (aqi <= 200) return { status: 'Unhealthy', color: 'var(--aqi-unhealthy)', pinClass: 'pin-unhealthy' };
            if (aqi <= 300) return { status: 'Very Unhealthy', color: 'var(--aqi-very-unhealthy)', pinClass: 'pin-very-unhealthy' };
            return { status: 'Hazardous', color: 'var(--aqi-hazardous)', pinClass: 'pin-hazardous' };
        }

        function getGuidance(status) {
            const guidanceMap = {
                'Good': ['Air quality is satisfactory.', 'Enjoy your outdoor activities!', 'No special precautions needed.'],
                'Moderate': ['Sensitive individuals should limit prolonged outdoor exertion.', 'Keep windows closed.'],
                'Sensitive': ['Sensitive groups should reduce outdoor exercise.', 'Wear a mask if sensitive.'],
                'Unhealthy': ['Everyone should limit outdoor exertion.', 'Wear a protective mask.', 'Reduce intensity.'],
                'Very Unhealthy': ['Health alert: everyone may experience more serious health effects.', 'Stay indoors if possible.'],
                'Hazardous': ['Emergency conditions.', 'Avoid all outdoor activities.', 'Wear N95/FFP2 mask.', 'Close windows.']
            };
            return guidanceMap[status] || [];
        }

        function getSchemaCondition(code) {
            if (code === 0) return 'Clear Sky';
            if (code <= 3) return 'Partly Cloudy';
            if (code <= 48) return 'Foggy';
            if (code <= 67) return 'Rainy';
            if (code <= 77) return 'Snowy';
            if (code <= 82) return 'Rain Showers';
            if (code <= 99) return 'Thunderstorm';
            return 'Moderate Cloud';
        }

        function getWeatherIcon(code) {
            if (code === 0) return '☀️';
            if (code <= 3) return '⛅';
            if (code <= 48) return '🌫️';
            if (code <= 67) return '🌧️';
            if (code <= 77) return '❄️';
            if (code <= 82) return '🌦️';
            if (code <= 99) return '⛈️';
            return '☁️';
        }

        areaName.innerText = `${aqiData.status} - ${displayName}`;
        alertMsg.innerHTML = `<strong>ALERT:</strong> Air Quality is ${aqiData.status}. ${randomAQI > 150 ? 'Avoid outdoor activity' : 'Stay safe.'}`;
        aqiAlert.style.backgroundColor = aqiData.color;

        // Update guidance list with animation
        guidanceList.innerHTML = '';
        guidance.forEach((item, index) => {
            const li = document.createElement('li');
            li.innerText = item;
            li.style.opacity = '0';
            li.style.transform = 'translateX(-20px)';
            li.style.transition = `all 0.4s ease ${index * 0.1}s`;
            guidanceList.appendChild(li);
            setTimeout(() => {
                li.style.opacity = '1';
                li.style.transform = 'translateX(0)';
            }, 50);
        });
    }

    // Legend tab switching
    legendItems.forEach(item => {
        item.addEventListener('click', () => {
            legendItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            highlightPins(item.dataset.range);
        });
    });

    function highlightPins(range) {
        pins.forEach(pin => {
            pin.style.opacity = '0.3';
            pin.style.transform = 'rotate(-45deg) scale(0.8)';
            const isMatch = (range === 'good' && pin.classList.contains('pin-good')) ||
                (range === 'moderate' && pin.classList.contains('pin-moderate')) ||
                (range === 'poor' && pin.classList.contains('pin-sensitive')) || // Mapping legacy 'poor' to 'sensitive'
                (range === 'hazardous' && pin.classList.contains('pin-hazardous'));

            if (isMatch) {
                pin.style.opacity = '1';
                pin.style.transform = 'rotate(-45deg) scale(1.1)';
            }
        });
    }

    // AI Chat Elements
    const aiChatToggle = document.getElementById('aiChatToggle');
    const aiChatWindow = document.getElementById('aiChatWindow');
    const closeChat = document.getElementById('closeChat');
    const chatInput = document.getElementById('chatInput');
    const sendChatBtn = document.getElementById('sendChatBtn');
    const chatMessages = document.getElementById('chatMessages');

    // AI Chat Toggle Logic
    aiChatToggle.addEventListener('click', () => {
        aiChatWindow.classList.toggle('hidden');
        if (!aiChatWindow.classList.contains('hidden')) {
            chatInput.focus();
        }
    });

    closeChat.addEventListener('click', () => {
        aiChatWindow.classList.add('hidden');
    });

    // Chat Logic
    function addMessage(text, isUser = false) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${isUser ? 'user-message' : 'ai-message'}`;
        msgDiv.textContent = text;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    async function handleChat() {
        const text = chatInput.value.trim();
        if (!text) return;

        addMessage(text, true);
        chatInput.value = '';

        // Show AI Typing
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message ai-message typing';
        typingDiv.textContent = '...';
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        // Simulate AI Response (In a real app, you'd call an API here)
        // Since I don't have an API key here, I will provide intelligent local responses
        // based on the app's context.
        setTimeout(() => {
            chatMessages.removeChild(typingDiv);
            const response = getAIResponse(text);
            addMessage(response);
        }, 1000);
    }

    function getAIResponse(query) {
        query = query.toLowerCase();
        if (query.includes('hi') || query.includes('hello')) return "Hello! I'm AirGuard AI. I can help you understand air quality data and provide health tips. What's on your mind?";
        if (query.includes('aqi') || query.includes('air quality')) return "AQI (Air Quality Index) measures how clean or polluted the air is. 0-50 is Good, 51-100 is Moderate, and above 150 is Unhealthy.";
        if (query.includes('mask') || query.includes('protect')) return "When AQI is high, wearing an N95 mask is highly recommended. It filters out fine particulate matter (PM2.5) effectively.";
        if (query.includes('pune')) return "I'm currently monitoring Pune. The air quality varies, but you can always check the live map for the latest station data!";
        if (query.includes('health') || query.includes('tips')) return "To stay healthy: 1. Monitor AQI daily. 2. Use air purifiers indoors. 3. Avoid outdoor exercise during peak pollution hours.";
        return "That's a great question about air quality! I'm here to help you stay safe. You can ask me about AQI levels, health precautions, or specific areas.";
    }

    sendChatBtn.addEventListener('click', handleChat);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleChat();
    });

    // Startup Sequence
    async function detectStartupLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    simulateAQIFetch('Your Current Location', lat, lng);
                },
                (error) => {
                    console.warn('Geolocation denied or failed, falling back to default.', error);
                    simulateAQIFetch('Pune (Default Location)', 18.5204, 73.8567);
                },
                { timeout: 5000 }
            );
        } else {
            simulateAQIFetch('Pune (Default Location)', 18.5204, 73.8567);
        }
    }

    // Initial Load
    detectStartupLocation();
});
