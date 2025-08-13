// public/host.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import {
  getDatabase, ref, set, onValue, push, update, remove
} from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBSYllspXW0kTllkdBiwJVItIA5-u1MSoU",
  authDomain: "live-quiz-app-1ab3c.firebaseapp.com",
  databaseURL: "https://live-quiz-app-1ab3c-default-rtdb.firebaseio.com",
  projectId: "live-quiz-app-1ab3c",
  storageBucket: "live-quiz-app-1ab3c.appspot.com",
  messagingSenderId: "249334025236",
  appId: "1:249334025236:web:4a7eb6960e5447e4096b01"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Create or reuse session
let sessionId = localStorage.getItem("sessionId");
if (!sessionId) {
  sessionId = push(ref(db, "sessions")).key;
  localStorage.setItem("sessionId", sessionId);
}

// Display QR
const qr = document.getElementById("qrCode");
const voteURL = `https://live-quiz-app-1ab3c.web.app/vote.html?session=${sessionId}`;
qr.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(voteURL)}`;

// Add Question
document.getElementById("questionForm").addEventListener("submit", e => {
  e.preventDefault();
  const question = document.getElementById("questionInput").value;
  const options = Array.from(document.querySelectorAll(".option-input"))
    .map(i => i.value).filter(v => v.trim());

  if (options.length < 2) return alert("Add at least 2 options!");

  const qid = push(ref(db, `sessions/${sessionId}/questions`)).key;
  const voteMap = Object.fromEntries(options.map(o => [o, 0]));

  set(ref(db, `sessions/${sessionId}/questions/${qid}`), {
    question,
    options,
    votes: voteMap
  });

  set(ref(db, `sessions/${sessionId}/currentQuestion`), qid);

  document.getElementById("questionForm").reset();
});

// Reset Question
document.getElementById("resetBtn").addEventListener("click", () => {
  set(ref(db, `sessions/${sessionId}/currentQuestion`), null);
});

// End Session
document.getElementById("endBtn").addEventListener("click", () => {
  remove(ref(db, `sessions/${sessionId}`));
  localStorage.removeItem("sessionId");
  alert("Session ended!");
  window.location.reload();
});

// Live Results
const resultsDiv = document.getElementById("results");
onValue(ref(db, `sessions/${sessionId}/currentQuestion`), snap => {
  const qid = snap.val();
  if (!qid) return resultsDiv.innerHTML = "";

  onValue(ref(db, `sessions/${sessionId}/questions/${qid}/votes`), snapshot => {
    const votes = snapshot.val() || {};
    const total = Object.values(votes).reduce((a, b) => a + b, 0);
    resultsDiv.innerHTML = "";

    Object.entries(votes).forEach(([opt, count]) => {
      const percent = total ? Math.round((count / total) * 100) : 0;
      resultsDiv.innerHTML += `
        <div class="font-medium">${opt} - ${percent}% (${count})</div>
        <div class="bg-gray-300 h-4 w-full rounded">
          <div class="bg-blue-500 h-4 rounded" style="width: ${percent}%"></div>
        </div>
      `;
    });
  });
});
