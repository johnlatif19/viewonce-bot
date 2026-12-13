const API_BASE = 'https://viewonce-bot-backend.up.railway.app';

const phoneInput = document.getElementById('phoneInput');
const connectBtn = document.getElementById('connectBtn');
const codeDisplay = document.getElementById('codeDisplay');
const pairingCode = document.getElementById('pairingCode');
const sessionsList = document.getElementById('sessionsList');

const activeSessions = new Map();

connectBtn.addEventListener('click', async () => {
    const phoneNumber = phoneInput.value.trim();
    if (!phoneNumber || !/^\d+$/.test(phoneNumber)) {
        alert('أدخل رقم هاتف صحيح (أرقام فقط مع رمز الدولة)');
        return;
    }

    connectBtn.disabled = true;
    connectBtn.textContent = 'جارٍ الطلب...';

    try {
        const res = await fetch(`${API_BASE}/api/connect`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phoneNumber })
        });
        const data = await res.json();

        if (data.code) {
            pairingCode.textContent = data.code;
            codeDisplay.classList.remove('hidden');
            addSessionCard(phoneNumber, data.code);
        } else if (data.status === 'already_running') {
            alert('هذا الرقم قيد التشغيل بالفعل.');
        } else {
            alert('حدث خطأ: ' + (data.message || 'غير معروف'));
        }
    } catch (err) {
        alert('تعذر الاتصال بالخادم: ' + err.message);
    } finally {
        connectBtn.disabled = false;
        connectBtn.textContent = 'طلب رمز الاقتران';
    }
});

function addSessionCard(phoneNumber, code) {
    const existing = document.querySelector(`[data-phone="${phoneNumber}"]`);
    if (existing) {
        existing.querySelector('.session-code').textContent = code;
        return;
    }

    const card = document.createElement('div');
    card.className = 'session-card';
    card.dataset.phone = phoneNumber;
    card.innerHTML = `
        <div class="session-info">
            <span class="session-phone">${phoneNumber}</span>
            <span class="session-code">${code || '—'}</span>
        </div>
        <span class="session-status" data-phone="${phoneNumber}">غير متصل</span>
    `;
    sessionsList.appendChild(card);
    activeSessions.set(phoneNumber, code);
    pollStatus(phoneNumber);
}

async function pollStatus(phoneNumber) {
    const statusEl = document.querySelector(`.session-status[data-phone="${phoneNumber}"]`);
    if (!statusEl) return;

    try {
        const res = await fetch(`${API_BASE}/api/status/${phoneNumber}`);
        const data = await res.json();
        if (data.status === 'connected') {
            statusEl.textContent = 'متصل ✅';
            statusEl.className = 'session-status connected';
        } else if (data.status === 'awaiting_code') {
            statusEl.textContent = 'بانتظار إدخال الرمز';
            statusEl.className = 'session-status pending';
        } else {
            statusEl.textContent = 'غير متصل';
            statusEl.className = 'session-status';
        }
    } catch (e) {
        statusEl.textContent = 'خطأ في الحالة';
    }

    setTimeout(() => pollStatus(phoneNumber), 5000);
}
