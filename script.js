const API_URL = 'http://viewonce-bot-backend.up.railway.app/health';

const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');

async function checkStatus() {
    try {
        const response = await fetch(API_URL, { method: 'GET' });
        if (response.ok) {
            statusDot.className = 'status-dot online';
            statusText.textContent = 'البوت متصل ويعمل';
        } else {
            statusDot.className = 'status-dot offline';
            statusText.textContent = 'البوت غير متاح';
        }
    } catch (error) {
        statusDot.className = 'status-dot offline';
        statusText.textContent = 'تعذر الاتصال بالخادم';
    }
}

checkStatus();
setInterval(checkStatus, 30000);
