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
        // Simulation of live data updates
        setInterval(updateStats, 3000);
    }

    function populateSensorTable() {
        const locations = ['Mumbai Central', 'Pune North', 'Delhi NCR', 'Bangalore East', 'Chennai Port', 'Hyderabad Tech'];
        const stations = [];

        for (let i = 0; i < 15; i++) {
            const id = 'STN-' + Math.floor(Math.random() * 9000 + 1000);
            const loc = locations[Math.floor(Math.random() * locations.length)];
            const aqi = Math.floor(Math.random() * 250) + 20;
            const status = Math.random() > 0.1 ? 'Online' : 'Offline';
            const uptime = (Math.random() * 100).toFixed(1) + '%';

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

    function updateStats() {
        // Randomly nudge some values to make it look live
        const loadVal = Math.floor(Math.random() * 10) + 20;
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
