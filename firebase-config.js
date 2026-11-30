const firebaseConfig = {
    apiKey: "AIzaSyCmzekmXEXPlsxegcVx-ATEeopxjOCXLQU",
    authDomain: "gpc-sarkhadi.firebaseapp.com",
    databaseURL: "https://gpc-sarkhadi-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "gpc-sarkhadi",
    storageBucket: "gpc-sarkhadi.firebasestorage.app",
    messagingSenderId: "6514070962",
    appId: "1:6514070962:web:21c605776e5705ff4500ab"
};

let db = null;
if (typeof firebase !== 'undefined') {
    firebase.initializeApp(firebaseConfig);
    db = firebase.database();
}

const DEFAULT_DATA = {
    notices: [
        {
            id: "n1",
            title: "सत्र 2026–27 के लिए प्रवेश (Admission) प्रारंभ — Nursery से कक्षा 8 तक प्रवेश उपलब्ध",
            category: "प्रवेश",
            details: "घनश्याम प्रसाद चौकरया विद्या मंदिर, सरखड़ी में नए शैक्षणिक सत्र 2026–27 के लिए प्रवेश प्रक्रिया प्रारंभ है।",
            date: "2026-11-30"
        },
        {
            id: "n2",
            title: "अर्धवार्षिक परीक्षा (Half-Yearly Exam) एवं मासिक मूल्यांकन सूचना",
            category: "परीक्षा",
            details: "सभी विद्यार्थियों की नियमित उपस्थिति एवं समय पर अभ्यास कार्य पूर्ण करना अनिवार्य है।",
            date: "2026-11-25"
        },
        {
            id: "n3",
            title: "प्रातःकालीन प्रार्थना सभा एवं सांस्कृतिक गतिविधियाँ",
            category: "कार्यक्रम",
            details: "विद्यार्थियों में संस्कार, अनुशासन और आत्मविश्वास के विकास हेतु प्रतिदिन प्रार्थना सभा आयोजित की जाती है।",
            date: "2026-11-20"
        }
    ],
    gallery: [
        { id: "g1", url: "images/schoolimage1.jpg", caption: "विद्यालय परिसर (School Campus)", sub: "घनश्याम प्रसाद चौकरया विद्या मंदिर, सरखड़ी", category: "Campus" },
        { id: "g2", url: "ghanshyam.jpg", caption: "स्वर्गीय श्री घनश्याम प्रसाद चौकरया जी", sub: "विद्यालय को समर्पित पावन स्मृति", category: "Memories" },
        { id: "g3", url: "founder.jpg", caption: "श्री रामकृष्ण चौकरया जी", sub: "संस्थापक, घनश्याम प्रसाद चौकरया विद्या मंदिर", category: "Memories" },
        { id: "g4", url: "images/duvek.jpg", caption: "दुवेक पटेल", sub: "शिक्षक एवं स्टाफ (Teacher & Staff)", category: "Teachers" },
        { id: "g5", url: "images/bhajan.jpg", caption: "भजन पटेल", sub: "शिक्षक एवं स्टाफ (Teacher & Staff)", category: "Teachers" },
        { id: "g6", url: "logo.png", caption: "विद्यालय प्रतीक चिह्न (School Logo)", sub: "ज्ञान से विकास, संस्कार से उत्कर्ष", category: "Campus" }
    ],
    admissions: [],
    inquiries: []
};

const SchoolDB = {
    async get(collection) {
        if (db) {
            const snap = await db.ref(collection).once('value');
            const val = snap.val();
            if (!val && DEFAULT_DATA[collection] && DEFAULT_DATA[collection].length > 0) {
                const initSnap = await db.ref('_seeded/' + collection).once('value');
                if (!initSnap.val()) {
                    for (const item of DEFAULT_DATA[collection]) {
                        const { id, ...cleanItem } = item;
                        await db.ref(collection).push(cleanItem);
                    }
                    await db.ref('_seeded/' + collection).set(true);
                    const freshSnap = await db.ref(collection).once('value');
                    const freshVal = freshSnap.val();
                    return freshVal ? Object.keys(freshVal).map(k => ({ id: k, ...freshVal[k] })).reverse() : [];
                }
            }
            return val ? Object.keys(val).map(k => ({ id: k, ...val[k] })).reverse() : [];
        } else {
            const local = localStorage.getItem('gpc_sarkhadi_' + collection);
            if (!local) {
                localStorage.setItem('gpc_sarkhadi_' + collection, JSON.stringify(DEFAULT_DATA[collection] || []));
                return DEFAULT_DATA[collection] || [];
            }
            return JSON.parse(local);
        }
    },

    async add(collection, item) {
        item.createdAt = new Date().toISOString();
        if (db) {
            const ref = db.ref(collection).push();
            await ref.set(item);
            return ref.key;
        } else {
            const list = await this.get(collection);
            item.id = 'id_' + Date.now();
            list.unshift(item);
            localStorage.setItem('gpc_sarkhadi_' + collection, JSON.stringify(list));
            return item.id;
        }
    },

    async remove(collection, id) {
        if (db) {
            await db.ref(`${collection}/${id}`).remove();
        } else {
            let list = await this.get(collection);
            list = list.filter(item => item.id !== id);
            localStorage.setItem('gpc_sarkhadi_' + collection, JSON.stringify(list));
        }
    },

    async updateStatus(collection, id, status) {
        if (db) {
            await db.ref(`${collection}/${id}/status`).set(status);
        } else {
            const list = await this.get(collection);
            const idx = list.findIndex(item => item.id === id);
            if (idx !== -1) {
                list[idx].status = status;
                localStorage.setItem('gpc_sarkhadi_' + collection, JSON.stringify(list));
            }
        }
    }
};
