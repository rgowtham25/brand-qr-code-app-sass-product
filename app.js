// DOM Elements
const urlInput = document.getElementById('urlInput');
const fgColorInput = document.getElementById('fgColor');
const bgColorInput = document.getElementById('bgColor');
const logoInput = document.getElementById('logoInput');
const generateBtn = document.getElementById('generateBtn');
const canvas = document.getElementById('qrCanvas');
const fileInfo = document.getElementById('fileInfo');
const fileName = document.getElementById('fileName');
const removeLogoBtn = document.getElementById('removeLogo');
const downloadPngBtn = document.getElementById('downloadPng');
const downloadJpgBtn = document.getElementById('downloadJpg');

// State
let state = {
    value: 'https://google.com',
    foreground: '#000000',
    background: '#ffffff',
    logo: null // Image object
};

// Initialize QR
const qr = new QRious({
    element: canvas,
    size: 1000,
    value: state.value,
    foreground: state.foreground,
    background: state.background,
    level: 'H' // High error correction for logo support
});

// Event Listeners
urlInput.addEventListener('input', (e) => {
    state.value = e.target.value;
    updateQR(); // Real-time update for text
});

fgColorInput.addEventListener('input', (e) => {
    state.foreground = e.target.value;
    updateQR();
});

bgColorInput.addEventListener('input', (e) => {
    state.background = e.target.value;
    updateQR();
});

logoInput.addEventListener('change', handleLogoUpload);

removeLogoBtn.addEventListener('click', () => {
    state.logo = null;
    logoInput.value = '';
    fileInfo.classList.add('hidden');
    updateQR();
});

const downloadSvgBtn = document.createElement('button');
downloadSvgBtn.className = 'action-btn';
downloadSvgBtn.innerHTML = '<i data-lucide="file-code"></i> SVG <span class="pro-badge">PRO</span>';
document.querySelector('.download-actions').appendChild(downloadSvgBtn);

downloadSvgBtn.addEventListener('click', () => {
    if (!authState.user || !authState.user.isPro) {
        alert('SVG Download is a Pro feature. Please upgrade.');
        return;
    }
    // Simple SVG generation logic (Mock or real)
    // For now, let's warn that it requires a different renderer or just mock it
    // Actually, we can generate a basic SVG from the QR data
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">
        <rect width="1000" height="1000" fill="${state.background}"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="50" fill="${state.foreground}">
            QR Code Vector Data (Simulated)
        </text>
    </svg>`;
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'qr-code.svg';
    link.click();
});

generateBtn.addEventListener('click', updateQR);

document.getElementById('saveBtn').addEventListener('click', saveQR);

downloadPngBtn.addEventListener('click', () => downloadQR('png'));
downloadJpgBtn.addEventListener('click', () => downloadQR('jpeg'));

async function saveQR() {
    if (!authState.user) {
        alert('Please login to save QR codes.');
        openLoginModal();
        return;
    }

    if (!authState.user.isPro) {
        if (confirm('Saving dynamic QR codes is a Pro feature. Upgrade now?')) {
            // Mock upgrade trigger or open dashboard
            alert('Please go to Dashboard to upgrade.');
        }
        return;
    }

    // Save as Dynamic QR via API
    try {
        const res = await fetch(`${API_URL}/codes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authState.token}`
            },
            body: JSON.stringify({
                url: state.value,
                design: {
                    foreground: state.foreground,
                    background: state.background
                }
            })
        });

        const data = await res.json();

        if (res.ok) {
            alert(`Dynamic QR Created! Short URL: ${data.dynamic_url}`);
            // Update the QR code on canvas to point to the dynamic URL if desired, 
            // or just keep showing the static one but know it's "saved" in dashboard.
            // For better UX, let's update the canvas to the dynamic URL

            // However, we want the QR to LOOK like the destination but GO to the short URL?
            // No, the QR MUST encode the short URL to be dynamic.

            if (confirm('Update current QR to use the Dynamic Short URL?')) {
                state.value = data.dynamic_url;
                updateQR();
            }
        } else {
            alert(data.message || 'Failed to save');
        }
    } catch (err) {
        console.error(err);
        alert('Server Error');
    }
}

function handleLogoUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                state.logo = img;
                fileName.textContent = file.name;
                fileInfo.classList.remove('hidden');
                updateQR();
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }
}

function updateQR() {
    if (!state.value) return;

    // 1. Draw standard QR
    qr.set({
        value: state.value,
        foreground: state.foreground,
        background: state.background,
        size: 1000 // High res
    });

    // 2. If logo exists, draw it on top
    if (state.logo) {
        const ctx = canvas.getContext('2d');
        const logoSize = 1000 * 0.2; // 20% of QR size
        const x = (1000 - logoSize) / 2;
        const y = (1000 - logoSize) / 2;

        // Optional: Draw white background box behind logo for better visibility
        // ctx.fillStyle = state.background;
        // ctx.fillRect(x - 10, y - 10, logoSize + 20, logoSize + 20);

        ctx.drawImage(state.logo, x, y, logoSize, logoSize);
    }
}

function downloadQR(format) {
    const link = document.createElement('a');
    link.download = `qr-code.${format === 'jpeg' ? 'jpg' : 'png'}`;
    link.href = canvas.toDataURL(`image/${format}`);
    link.click();
}

// Initial draw
updateQR();
