const socket = io();
const form = document.getElementById("questionForm");
const optionsContainer = document.getElementById("optionsContainer");
const results = document.getElementById("results");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const question = document.getElementById("questionInput").value;
  const options = Array.from(optionsContainer.querySelectorAll("input"))
    .map(input => input.value.trim())
    .filter(v => v !== "");

  if (!question || options.length < 2) {
    alert("Enter at least 2 options and a question.");
    return;
  }

  socket.emit("new-question", { question, options });
});

socket.on("votes", (votes) => {
  results.innerHTML = "";
  const totalVotes = Object.values(votes).reduce((a, b) => a + b, 0);
  for (const [option, count] of Object.entries(votes)) {
    const percent = totalVotes === 0 ? 0 : Math.round((count / totalVotes) * 100);
    const bar = document.createElement("div");
    bar.innerHTML = `
      <div style="margin-bottom: 10px;">
        <strong>${option}:</strong> ${percent}% (${count} votes)
        <div style="background:#eee; border-radius:8px; overflow:hidden;">
          <div style="width:${percent}%; height:20px; background:#3B82F6;"></div>
        </div>
      </div>`;
    results.appendChild(bar);
  }
});
