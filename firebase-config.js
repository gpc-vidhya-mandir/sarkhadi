// Firebase Configuration (Apne Firebase Console se keys yahan replace karein)
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCmzekmXEXPlsxegcVx-ATEeopxjOCXLQU",
  authDomain: "gpc-sarkhadi.firebaseapp.com",
  databaseURL: "https://gpc-sarkhadi-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "gpc-sarkhadi",
  storageBucket: "gpc-sarkhadi.firebasestorage.app",
  messagingSenderId: "6514070962",
  appId: "1:6514070962:web:21c605776e5705ff4500ab"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// Check karega ki Firebase configured hai ya nahi
const isFirebaseConfigured = firebaseConfig.apiKey !== "AIzaSyCmzekmXEXPlsxegcVx-ATEeopxjOCXLQU";
let db = null;

if (isFirebaseConfigured && typeof firebase !== 'undefined') {
    firebase.initializeApp(firebaseConfig);
    db = firebase.database();
    console.log("Firebase Cloud Backend Connected!");
} else {
    console.log("Demo Mode Active: Data browser ke LocalStorage mein save ho raha hai.");
}

// Default Data (Pehli baar open hone par website khali na dikhe)
const DEFAULT_DATA = {
    notices: [
        { id: "n1", title: "Admissions Open for Session 2026–27 (Nursery to Class 12)", category: "Admission", date: "2026-11-30" },
        { id: "n2", title: "Half-Yearly Examination Timetable Released", category: "Exam", date: "2026-11-25" },
        { id: "n3", title: "Annual Sports & Cultural Meet Next Month", category: "Event", date: "2026-11-20" }
    ],
    gallery: [
        { id: "g1", url: "images/schoolimage1.jpg", caption: "School Campus View", category: "Campus" },
        { id: "g2", url: "images/bhajan.jpg", caption: "Morning Prayer & Cultural Activity", category: "Cultural" },
        { id: "g3", url: "ghanshyam.jpg", caption: "School Main Building", category: "Campus" }
    ],
    admissions: [],
    inquiries: []
};

// Universal Database Helper (Firebase + LocalStorage dono par kaam karega)
const SchoolDB = {
    async get(collection) {
        if (db) {
            const snap = await db.ref(collection).once('value');
            const val = snap.val();
            return val ? Object.keys(val).map(k => ({ id: k, ...val[k] })).reverse() : [];
        } else {
            const local = localStorage.getItem('gpc_' + collection);
            if (!local) {
                localStorage.setItem('gpc_' + collection, JSON.stringify(DEFAULT_DATA[collection] || []));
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
            localStorage.setItem('gpc_' + collection, JSON.stringify(list));
            return item.id;
        }
    },

    async remove(collection, id) {
        if (db) {
            await db.ref(`${collection}/${id}`).remove();
        } else {
            let list = await this.get(collection);
            list = list.filter(item => item.id !== id);
            localStorage.setItem('gpc_' + collection, JSON.stringify(list));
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
                localStorage.setItem('gpc_' + collection, JSON.stringify(list));
            }
        }
    }
};
