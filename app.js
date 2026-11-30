// 1. Initialize Scroll Animations
AOS.init({ duration: 800, once: true, offset: 80 });

// 2. Mobile Menu Toggle
function toggleMenu() {
    document.getElementById('navLinks').classList.toggle('open');
}

// 3. Animated Counters
const counters = document.querySelectorAll('.counter');
counters.forEach(counter => {
    const updateCount = () => {
        const target = +counter.getAttribute('data-target');
        const count = +counter.innerText;
        const inc = Math.ceil(target / 40);
        if (count < target) {
            counter.innerText = Math.min(count + inc, target);
            setTimeout(updateCount, 30);
        } else {
            counter.innerText = target + (target === 100 ? '%' : '+');
        }
    };
    updateCount();
});

// 4. Load Live Notices
async function loadNotices() {
    const notices = await SchoolDB.get('notices');
    const container = document.getElementById('noticeContainer');
    const ticker = document.getElementById('liveTicker');

    if (!notices.length) {
        container.innerHTML = "<p>Abhi koi notice nahi hai.</p>";
        ticker.innerText = "Welcome to Ghanshyam Prasad Choukarya Vidya Mandir, Sarkhadi!";
        return;
    }

    ticker.innerText = notices.map(n => `🔔 [${n.category}] ${n.title}`).join("   •   ");

    container.innerHTML = notices.slice(0, 6).map(n => `
        <div class="card notice-card">
            <span class="badge">${n.category}</span>
            <h3 style="font-size: 1.05rem;">${n.title}</h3>
            <span class="notice-date">📅 ${n.date || 'Recent'}</span>
        </div>
    `).join('');
}

// 5. Load Dynamic Gallery & Filter
let allPhotos = [];
async function loadGallery() {
    allPhotos = await SchoolDB.get('gallery');
    renderGallery(allPhotos);
}

function renderGallery(photos) {
    const container = document.getElementById('galleryContainer');
    container.innerHTML = photos.map(p => `
        <div class="gallery-item" onclick="openLightbox('${p.url}', '${p.caption}')">
            <img src="${p.url}" alt="${p.caption}" loading="lazy">
            <div class="gallery-caption">${p.caption}</div>
        </div>
    `).join('');
}

function filterGallery(cat, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    if (cat === 'All') renderGallery(allPhotos);
    else renderGallery(allPhotos.filter(p => p.category === cat));
}

// 6. Lightbox
function openLightbox(url, caption) {
    document.getElementById('lightboxImg').src = url;
    document.getElementById('lightboxCap').innerText = caption;
    document.getElementById('lightbox').classList.add('active');
}
function closeLightbox() {
    document.getElementById('lightbox').classList.remove('active');
}

// 7. Online Admission Form Submit
document.getElementById('admissionForm').addEventListener('submit', async (e) => {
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
    msg.style.display = 'block';
    msg.innerHTML = `✅ Registration Successful! Aapka Application ID hai: <strong>${appId}</strong>. Hum jald hi aapse contact karenge.`;
    e.target.reset();
});

// Init on Load
loadNotices();
loadGallery();
