document.addEventListener('DOMContentLoaded', () => {
    // ADMIN CONFIG
    const ADMIN_PASS = 'Admin@AirGuard2026';

    // DOM Elements
    const adminLoginGate = document.getElementById('adminLoginGate');
    const adminDashboard = document.getElementById('adminDashboard');
    const adminPassInput = document.getElementById('adminPassInput');
    const loginError = document.getElementById('loginError');
    const adminLogout = document.getElementById('adminLogout');
    const sensorTableBody = document.getElementById('sensorTableBody');

    // Authentication Logic
    adminPassInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const val = adminPassInput.value;
            if (val === ADMIN_PASS) {
                loginSuccess();
            } else {
                loginFailure();
            }
        }
    });

    function loginSuccess() {
        adminLoginGate.classList.add('hidden');
        adminDashboard.classList.remove('hidden');
        sessionStorage.setItem('admin_session', 'active');
        initDashboard();
    }

    function loginFailure() {
        loginError.classList.remove('hidden');
        adminPassInput.value = '';
        // Shake animation simulation via class
        adminPassInput.parentElement.classList.add('shake');
        setTimeout(() => adminPassInput.parentElement.classList.remove('shake'), 400);
    }

    adminLogout.addEventListener('click', () => {
        sessionStorage.removeItem('admin_session');
        window.location.reload();
    });

    // Dashboard Logic
    function initDashboard() {
        populateSensorTable();
        populateActivityLog();
        // Simulation of live data updates
        setInterval(updateStats, 3000);
    }

    function populateSensorTable() {
        const locations = [
            'Kothrud, Pune', 'Baner, Pune', 'Hauz Khas, Delhi',
            'Indiranagar, Bangalore', 'Adyar, Chennai', 'Banjara Hills, Hyderabad',
            'Viman Nagar, Pune', 'Jubilee Hills, Hyderabad', 'Whitefield, Bangalore',
            'DLF Phase 3, Gurgaon', 'Powai, Mumbai', 'Koramangala, Bangalore'
        ];
        const stations = [];

        for (let i = 0; i < 15; i++) {
            const loc = locations[Math.floor(Math.random() * locations.length)];
            const regionCode = loc.split(', ')[1]?.substring(0, 2).toUpperCase() || 'IN';
            const id = `AQI-${regionCode}-${Math.floor(Math.random() * 900 + 100)}`;
            const aqi = Math.floor(Math.random() * 250) + 20;
            const status = Math.random() > 0.1 ? 'Online' : 'Offline';
            const uptime = (Math.random() * 15 + 85).toFixed(1) + '%'; // Realistic uptime 85-100%

            stations.push({ id, loc, aqi, status, uptime });
        }

        sensorTableBody.innerHTML = stations.map(s => `
            <tr>
                <td><code>${s.id}</code></td>
                <td>${s.loc}</td>
                <td><span class="aqi-val">${s.aqi}</span></td>
                <td>
                    <span class="status-indicator ${s.status === 'Online' ? 'status-online' : 'status-offline'}"></span>
                    ${s.status}
                </td>
                <td>${s.uptime}</td>
            </tr>
        `).join('');
    }

    function populateActivityLog() {
        const logs = [
            { user: 'Rohan M.', action: 'Station Reset', target: 'AQI-PU-452', time: '2 mins ago' },
            { user: 'Priya S.', action: 'Alert Triggered', target: 'Mumbai Central', time: '14 mins ago' },
            { user: 'System', action: 'API Sync', target: 'OpenWeather Map', time: '41 mins ago' },
            { user: 'Amit K.', action: 'New User Registered', target: 'Pune North', time: '1 hr ago' },
            { user: 'System', action: 'DB Backup', target: 'Primary Node', time: '2 hrs ago' }
        ];

        const logContainer = document.getElementById('activityLogBody');
        if (logContainer) {
            logContainer.innerHTML = logs.map(l => `
                <div class="log-entry">
                    <span class="log-user">${l.user}</span>
                    <span class="log-action">${l.action}</span>
                    <span class="log-target">${l.target}</span>
                    <span class="log-time">${l.time}</span>
                </div>
            `).join('');
        }
    }

    function updateStats() {
        // Randomly nudge some values to make it look live
        const loadVal = Math.floor(Math.random() * 8) + 30; // Nudge around 30-38%
        const loadProgress = document.querySelector('.load-progress');
        const loadText = document.querySelector('.stat-card:nth-child(3) .stat-value');

        if (loadProgress && loadText) {
            loadProgress.style.width = loadVal + '%';
            loadText.innerText = loadVal + '%';
        }
    }

    // Session Check
    if (sessionStorage.getItem('admin_session') === 'active') {
        loginSuccess();
    }
});
