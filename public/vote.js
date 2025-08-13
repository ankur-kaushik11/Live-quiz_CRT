// public/vote.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getDatabase, ref, onValue, update, get } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";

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

const urlParams = new URLSearchParams(window.location.search);
const sessionId = urlParams.get("session");

const voteForm = document.getElementById("voteForm");
const currentQuestion = document.getElementById("currentQuestion");
const thankYou = document.getElementById("thankYou");

function renderVoteForm(question, options) {
  currentQuestion.textContent = question;
  voteForm.innerHTML = "";

  options.forEach(opt => {
    const label = document.createElement("label");
    label.className = "flex items-center space-x-2";

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "voteOption";
    input.value = opt;

    label.appendChild(input);
    label.appendChild(document.createTextNode(opt));
    voteForm.appendChild(label);
  });

  const submitBtn = document.createElement("button");
  submitBtn.textContent = "Submit Vote";
  submitBtn.type = "submit";
  submitBtn.className = "mt-4 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700";
  voteForm.appendChild(submitBtn);
}

// Listen for question
onValue(ref(db, `sessions/${sessionId}/currentQuestion`), snapshot => {
  const qid = snapshot.val();
  if (!qid) return;

  get(ref(db, `sessions/${sessionId}/questions/${qid}`)).then(snap => {
    const data = snap.val();
    if (data) {
      renderVoteForm(data.question, data.options);
      thankYou.classList.add("hidden");
    }
  });
});

// Submit vote
voteForm.addEventListener("submit", e => {
  e.preventDefault();
  const selected = voteForm.querySelector("input[name='voteOption']:checked");
  if (!selected) return alert("Please select an option!");

  const vote = selected.value;

  get(ref(db, `sessions/${sessionId}/currentQuestion`)).then(qSnap => {
    const qid = qSnap.val();
    if (!qid) return;

    const votePath = `sessions/${sessionId}/questions/${qid}/votes/${vote}`;
    get(ref(db, votePath)).then(countSnap => {
      const count = countSnap.val() || 0;
      update(ref(db), {
        [votePath]: count + 1
      });

      voteForm.innerHTML = "";
      thankYou.classList.remove("hidden");
    });
  });
});
