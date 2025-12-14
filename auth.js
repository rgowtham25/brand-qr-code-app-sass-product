// Auth State
const authState = {
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null
};

// API Base URL
const API_URL = 'http://localhost:5000/api/v1';

// DOM Elements for Auth
const loginBtn = document.querySelector('.ghost-btn'); // Login button in header
const signupBtn = document.querySelector('.secondary-btn'); // Signup button in header
const appContainer = document.querySelector('.app-container');

// Create Modal for specific actions
function createModal(title, content, actionBtnText, actionCallback) {
    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'modal-overlay';

    const modal = document.createElement('div');
    modal.className = 'modal';

    modal.innerHTML = `
        <div class="modal-header">
            <h3>${title}</h3>
            <button class="close-modal"><i data-lucide="x"></i></button>
        </div>
        <div class="modal-content">
            ${content}
        </div>
        <div class="modal-footer">
            <button class="primary-btn full-width">${actionBtnText}</button>
        </div>
    `;

    modalOverlay.appendChild(modal);
    document.body.appendChild(modalOverlay);
    lucide.createIcons();

    // Event Listeners
    const closeBtn = modal.querySelector('.close-modal');
    closeBtn.addEventListener('click', () => modalOverlay.remove());

    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) modalOverlay.remove();
    });

    const primaryAction = modal.querySelector('.primary-btn');
    primaryAction.addEventListener('click', () => {
        actionCallback(modal);
    });
}

function updateAuthUI() {
    const userMenu = document.querySelector('.user-menu');
    if (authState.user) {
        userMenu.innerHTML = `
            <span class="user-greeting">Hi, ${authState.user.name}</span>
            <button id="dashboardBtn" class="ghost-btn">Dashboard</button>
            <button id="logoutBtn" class="secondary-btn">Logout</button>
        `;

        document.getElementById('logoutBtn').addEventListener('click', () => {
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            authState.user = null;
            authState.token = null;
            updateAuthUI();
            window.location.reload();
        });

        document.getElementById('dashboardBtn').addEventListener('click', toggleDashboard);
    } else {
        userMenu.innerHTML = `
            <button class="ghost-btn" id="loginBtn">Login</button>
            <button class="secondary-btn" id="signupBtn">Sign Up</button>
        `;
        // Re-attach listeners
        document.getElementById('loginBtn').addEventListener('click', openLoginModal);
        document.getElementById('signupBtn').addEventListener('click', openSignupModal);
    }
}

function openLoginModal() {
    const content = `
        <div class="form-group">
            <label>Email</label>
            <input type="email" placeholder="user@example.com" class="modal-input" id="loginEmail">
        </div>
        <div class="form-group">
            <label>Password</label>
            <input type="password" placeholder="••••••" class="modal-input" id="loginPassword">
        </div>
    `;

    createModal('Login', content, 'Sign In', async (modal) => {
        const email = modal.querySelector('#loginEmail').value;
        const password = modal.querySelector('#loginPassword').value;

        try {
            const res = await fetch(`${API_URL}/user/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();

            if (res.ok) {
                localStorage.setItem('user', JSON.stringify(data.user));
                localStorage.setItem('token', data.token);
                authState.user = data.user;
                authState.token = data.token;
                updateAuthUI();
                modal.parentElement.remove();
            } else {
                alert(data.message || 'Login failed');
            }
        } catch (err) {
            console.error(err);
            alert('Server error');
        }
    });
}

function openSignupModal() {
    const content = `
        <div class="form-group">
            <label>Full Name</label>
            <input type="text" placeholder="John Doe" class="modal-input" id="signupName">
        </div>
        <div class="form-group">
            <label>Email</label>
            <input type="email" placeholder="user@example.com" class="modal-input" id="signupEmail">
        </div>
        <div class="form-group">
            <label>Password</label>
            <input type="password" placeholder="••••••" class="modal-input" id="signupPassword">
        </div>
    `;

    createModal('Create Account', content, 'Get Started Free', async (modal) => {
        const name = modal.querySelector('#signupName').value;
        const email = modal.querySelector('#signupEmail').value;
        const password = modal.querySelector('#signupPassword').value;

        try {
            const res = await fetch(`${API_URL}/user/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });
            const data = await res.json();

            if (res.ok) {
                localStorage.setItem('user', JSON.stringify(data.user));
                localStorage.setItem('token', data.token);
                authState.user = data.user;
                authState.token = data.token;
                updateAuthUI();
                modal.parentElement.remove();
            } else {
                alert(data.message || 'Signup failed');
            }
        } catch (err) {
            console.error(err);
            alert('Server error');
        }
    });
}

// Initial UI check
document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
});

// Dashboard Logic
let dashboardOpen = false;
async function toggleDashboard() {
    let dashboard = document.getElementById('dashboardOverlay');

    // If open, close it
    if (dashboard) {
        dashboard.remove();
        dashboardOpen = false;
        return;
    }

    // Fetch saved QRs from API
    let savedQRs = [];
    if (authState.token) {
        try {
            const res = await fetch(`${API_URL}/codes`, {
                headers: { 'Authorization': `Bearer ${authState.token}` }
            });
            if (res.ok) {
                savedQRs = await res.json();
            } else {
                console.error('Failed to fetch QRs:', res.status);
            }
        } catch (err) {
            console.error('Failed to fetch QRs', err);
        }
    } else {
        // Fallback to local storage if no token
        savedQRs = JSON.parse(localStorage.getItem('savedQRs_' + (authState.user ? authState.user.email : 'guest'))) || [];
    }

    dashboard = document.createElement('div');
    dashboard.id = 'dashboardOverlay';
    dashboard.className = 'dashboard-overlay';

    const qrListHTML = savedQRs.length > 0
        ? savedQRs.map(qr => `
            <div class="qr-item-card">
                <div class="qr-preview" style="background: center/cover url('https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qr.url)}')"></div>
                <div class="qr-details">
                    <h4>${qr.name || 'Dynamic QR'}</h4>
                    <p>${qr.url}</p>
                    <p class="scans-count"><i data-lucide="bar-chart-2"></i> ${qr.scans || 0} Scans</p>
                    <span class="date">${new Date(qr.created_at || qr.date).toLocaleDateString()}</span>
                </div>
                <div class="qr-actions">
                     <a href="${qr.dynamic_url || '#'}" target="_blank" class="icon-btn" title="Open Dynamic Link"><i data-lucide="external-link"></i></a>
                     <button class="icon-btn analytics-btn" data-id="${qr.id}" title="View Analytics"><i data-lucide="pie-chart"></i></button>
                </div>
            </div>
        `).join('')
        : '<p class="empty-state">No saved QR codes yet.</p>';

    dashboard.innerHTML = `
        <div class="dashboard-container">
            <div class="dashboard-header">
                <h2>My Dashboard</h2>
                <div class="dashboard-actions">
                    <button class="icon-btn close-dashboard"><i data-lucide="x"></i></button>
                </div>
            </div>
            
            <div class="dashboard-stats">
                <div class="stat-card">
                    <h3>Total Scans</h3>
                    <p class="stat-value">${savedQRs.reduce((acc, curr) => acc + (curr.scans || 0), 0)}</p>
                    <span class="stat-label">Real-time</span>
                </div>
                <div class="stat-card">
                    <h3>Generated</h3>
                    <p class="stat-value">${savedQRs.length}</p>
                </div>
                <div class="stat-card">
                    <h3>Plan</h3>
                    <p class="stat-value">${authState.user.isPro ? 'Pro' : 'Free'}</p>
                    ${!authState.user.isPro ? '<button id="upgradeBtn" class="text-btn">Upgrade to Pro</button>' : ''}
                </div>
            </div>

            <div class="dashboard-content">
                <h3>My Dynamic QR Codes</h3>
                <div class="qr-grid">
                    ${qrListHTML}
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(dashboard);
    lucide.createIcons();
    dashboardOpen = true;

    // Dashboard Listeners
    dashboard.querySelector('.close-dashboard').addEventListener('click', toggleDashboard);

    // Analytics Listeners
    dashboard.querySelectorAll('.analytics-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const qrId = e.currentTarget.dataset.id;
            if (!authState.user.isPro) {
                alert('Analytics is a Pro feature.');
                return;
            }
            openAnalyticsModal(qrId);
        });
    });

    const upgradeBtn = dashboard.querySelector('#upgradeBtn');
    if (upgradeBtn) {
        upgradeBtn.addEventListener('click', () => {
            if (confirm('Upgrade to Pro for $9.99/mo? (Mock Payment)')) {
                const user = { ...authState.user, isPro: true };
                localStorage.setItem('user', JSON.stringify(user));
                authState.user = user;
                toggleDashboard(); toggleDashboard();
            }
        });
    }
}

async function openAnalyticsModal(qrId) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
        <div class="modal" style="width: 800px; max-width: 95%;">
             <div class="modal-header">
                <h3>Analytics Report</h3>
                <button class="close-modal"><i data-lucide="x"></i></button>
            </div>
            <div class="modal-content" style="display: block;">
                <div style="margin-bottom: 20px;">
                    <h4>Total Scans: <span id="totalScans" style="color: var(--primary); font-size: 1.5em;">Loading...</span></h4>
                </div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                    <div>
                        <canvas id="trendChart"></canvas>
                    </div>
                    <div>
                        <canvas id="locationChart"></canvas>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);
    lucide.createIcons();

    overlay.querySelector('.close-modal').addEventListener('click', () => overlay.remove());

    // Fetch Data
    try {
        const res = await fetch(`${API_URL}/codes/${qrId}/analytics`, {
            headers: { 'Authorization': `Bearer ${authState.token}` }
        });

        if (!res.ok) throw new Error('Failed to fetch stats');

        const data = await res.json();
        document.getElementById('totalScans').textContent = data.total_scans;

        // Render Charts
        new Chart(document.getElementById('trendChart'), {
            type: 'line',
            data: {
                labels: data.scan_trend.map(d => d.day),
                datasets: [{
                    label: 'Scans per Day',
                    data: data.scan_trend.map(d => d.count),
                    borderColor: '#4f46e5',
                    tension: 0.1
                }]
            }
        });

        new Chart(document.getElementById('locationChart'), {
            type: 'doughnut',
            data: {
                labels: data.top_locations.map(d => d.country),
                datasets: [{
                    data: data.top_locations.map(d => d.count),
                    backgroundColor: ['#4f46e5', '#f6d365', '#fda085', '#10b981']
                }]
            }
        });

    } catch (e) {
        console.error(e);
        document.getElementById('totalScans').textContent = 'Error loading data';
    }
}
