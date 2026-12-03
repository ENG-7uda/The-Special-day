// =========================
// FIREBASE SETUP
// =========================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getFirestore, collection, addDoc, query, orderBy, limit,
    onSnapshot, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// 👇 الصق هنا الـ config بتاع مشروعك من Firebase Console
const firebaseConfig = {
    apiKey: "AIzaSyBQmHXPduo1YfFe9HbNU12tlAiOxicCpI8",
    authDomain: "moataz-41b81.firebaseapp.com",
    projectId: "moataz-41b81",
    storageBucket: "moataz-41b81.firebasestorage.app",
    messagingSenderId: "934248104789",
    appId: "1:934248104789:web:7e39f14aaedad5485265dc",
    measurementId: "G-33V0QPLLQQ"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);


// =========================
// EXPLORE BUTTON
// =========================

const exploreBtn = document.getElementById("exploreBtn");

exploreBtn.addEventListener("click", function () {

    document.getElementById("details").scrollIntoView({
        behavior: "smooth"
    });

});


// =========================
// COUNTDOWN

const weddingDate = new Date(
    "2026-12-10T21:00:00+02:00"
).getTime();

function updateCountdown() {

    const now = Date.now();
    const difference = weddingDate - now;

    if (difference <= 0) {
        document.getElementById("countdown").innerHTML =
            "The Special Day Is Here! ♡";
        return;
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((difference / (1000 * 60)) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    document.getElementById("days").textContent = days;
    document.getElementById("hours").textContent = hours;
    document.getElementById("minutes").textContent = minutes;
    document.getElementById("seconds").textContent = seconds;

}

updateCountdown();

setInterval(updateCountdown, 1000);

// =========================
// GUESTBOOK (Firebase Firestore)
// الرسايل بتتخزن على السيرفر وبتظهر لكل الضيوف لحظيًا
// =========================

const guestForm = document.getElementById("guestForm");
const messagesList = document.getElementById("messagesList");
const submitBtn = guestForm.querySelector("button[type='submit']");

const messagesRef = collection(db, "messages");
const messagesQuery = query(messagesRef, orderBy("createdAt", "desc"), limit(200));

// Live listener: كل ما حد يبعت رسالة تظهر عند الكل من غير refresh
onSnapshot(
    messagesQuery,
    function (snapshot) {

        messagesList.innerHTML = "";

        if (snapshot.empty) {
            const empty = document.createElement("p");
            empty.textContent = "Be the first to leave a message ♡";
            empty.style.textAlign = "center";
            messagesList.appendChild(empty);
            return;
        }

        snapshot.forEach(function (docSnap) {

            const message = docSnap.data();

            const card = document.createElement("div");
            card.className = "message-card";

            const header = document.createElement("div");
            header.className = "message-header";

            const name = document.createElement("strong");
            name.textContent = message.name;

            // createdAt بيبقى null لحظة الإرسال لحد ما السيرفر يرد
            const date = document.createElement("small");
            const when = message.createdAt ? message.createdAt.toDate() : new Date();
            date.textContent = when.toLocaleString();

            const text = document.createElement("p");
            text.textContent = message.text;

            header.appendChild(name);
            header.appendChild(date);
            card.appendChild(header);
            card.appendChild(text);

            messagesList.appendChild(card);
        });
    },
    function (error) {
        console.error("Firestore read error:", error);
        messagesList.textContent = "Couldn't load messages right now. Please refresh.";
    }
);

// Submit a new message
guestForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const name = document.getElementById("guestName").value.trim();
    const text = document.getElementById("guestMessage").value.trim();

    if (!name || !text) {
        return;
    }

    submitBtn.disabled = true;
    const oldLabel = submitBtn.textContent;
    submitBtn.textContent = "Sending...";

    try {
        await addDoc(messagesRef, {
            name: name.slice(0, 50),
            text: text.slice(0, 500),
            createdAt: serverTimestamp()
        });
        guestForm.reset();
    } catch (error) {
        console.error("Firestore write error:", error);
        alert("Sorry, your message couldn't be sent. Please try again.");
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = oldLabel;
    }
});