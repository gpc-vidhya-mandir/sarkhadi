if (typeof AOS !== 'undefined') {
    AOS.init({ duration: 800, once: true, offset: 70 });
}

const yearEl = document.getElementById('currentYear');
if (yearEl) yearEl.textContent = new Date().getFullYear();

function toggleMenu() {
    const nav = document.getElementById('navLinks');
    if (nav) nav.classList.toggle('open');
}

const counters = document.querySelectorAll('.counter');
counters.forEach(counter => {
    const updateCount = () => {
        const target = +counter.getAttribute('data-target');
        const suffix = counter.getAttribute('data-suffix') || '+';
        const count = +counter.innerText.replace(/[^0-9]/g, '');
        const inc = Math.max(1, Math.ceil(target / 40));
        if (count < target) {
            counter.innerText = Math.min(count + inc, target);
            setTimeout(updateCount, 30);
        } else {
            counter.innerText = target + suffix;
        }
    };
    updateCount();
});

async function initNotices() {
    if (typeof SchoolDB === 'undefined') return;
    const allNotices = await SchoolDB.get('notices');
    const ticker = document.getElementById('liveTicker');
    if (ticker && allNotices.length) {
        ticker.innerText = allNotices.map(n => `🔔 [${n.category}] ${n.title}`).join("   •   ");
    }
    const homeNoticeBox = document.getElementById('noticeContainer');
    if (homeNoticeBox) {
        homeNoticeBox.innerHTML = allNotices.slice(0, 6).map(n => `
            <div class="card notice-card">
                <span class="badge">${n.category}</span>
                <h3 style="font-size: 1.05rem;">${n.title}</h3>
                ${n.details ? `<p style="font-size: 0.9rem; color: var(--text-muted);">${n.details}</p>` : ''}
                <span class="notice-date">📅 ${n.date || 'नवीनतम सूचना'}</span>
            </div>
        `).join('');
    }
}

let allPhotos = [];
async function initGallery() {
    if (typeof SchoolDB === 'undefined') return;
    const galleryBox = document.getElementById('galleryContainer');
    if (!galleryBox) return;
    allPhotos = await SchoolDB.get('gallery');
    renderGallery(allPhotos);
}

function renderGallery(photos) {
    const container = document.getElementById('galleryContainer');
    if (!container) return;
    container.innerHTML = photos.map(p => `
        <div class="gallery-item" onclick="openLightbox('${p.url}', '${p.caption}', '${p.sub || ''}')">
            <img src="${p.url}" alt="${p.caption}" loading="lazy">
            <div class="gallery-caption">
                <strong>${p.caption}</strong>
                ${p.sub ? `<span>${p.sub}</span>` : ''}
            </div>
        </div>
    `).join('');
}

function filterGallery(cat, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    if (cat === 'All') renderGallery(allPhotos);
    else renderGallery(allPhotos.filter(p => p.category === cat));
}

function openLightbox(url, caption, sub) {
    const lb = document.getElementById('lightbox');
    if (!lb) return;
    document.getElementById('lightboxImg').src = url;
    document.getElementById('lightboxCap').innerHTML = `<strong>${caption}</strong>${sub ? `<br><small>${sub}</small>` : ''}`;
    lb.classList.add('active');
}
function closeLightbox() {
    const lb = document.getElementById('lightbox');
    if (lb) lb.classList.remove('active');
}

const admForm = document.getElementById('admissionForm');
if (admForm) {
    admForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const appId = 'GPC-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
        const data = {
            appId,
            name: document.getElementById('stName').value.trim(),
            father: document.getElementById('stFather').value.trim(),
            className: document.getElementById('stClass').value,
            phone: document.getElementById('stPhone').value.trim(),
            address: document.getElementById('stAddress').value.trim(),
            status: 'Pending'
        };
        await SchoolDB.add('admissions', data);
        const msg = document.getElementById('admissionSuccess');
        if (msg) {
            msg.style.display = 'block';
            msg.innerHTML = `✅ आपका ऑनलाइन प्रवेश आवेदन दर्ज हो गया है! Application ID: <strong>${appId}</strong>।`;
        }
        e.target.reset();
    });
}

initNotices();
initGallery();
