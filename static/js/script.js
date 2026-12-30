const grid = document.getElementById("members");
const errorBox = document.getElementById("error");
let members = []; // Only ever holds data confirmed by the server.

// Fetch wrapper: turns network, server and timeout problems into readable errors.
async function api(url, options = {}) {
  let response;
  try {
    response = await fetch(url, { ...options, cache: "no-store", signal: AbortSignal.timeout(8000) });
  } catch {
    throw new Error("Cannot reach the server. Check that Flask is running.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error || "The server had a problem. Please try again.");
  }
  return data;
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function updateCounts() {
  const free = members.filter((m) => m.available).length;
  document.getElementById("total").textContent = members.length;
  document.getElementById("available").textContent = free;
  document.getElementById("unavailable").textContent = members.length - free;
}

// Draw one card from confirmed data.
function paint(card, member) {
  card.classList.toggle("on", member.available);
  card.querySelector("button").setAttribute("aria-checked", member.available);
  card.querySelector(".status").textContent = member.available ? "Available" : "Unavailable";
}

function createCard(member) {
  const card = document.createElement("article");
  card.innerHTML = `<img alt="" width="108" height="108"><h2></h2><p></p>
    <span class="status"></span><button type="button" role="switch"></button>`;
  const firstName = member.name.split(" ")[0].toLowerCase();
  card.querySelector("img").src = `/static/images/avatars/${firstName}.png`;
  card.querySelector("h2").textContent = member.name;
  card.querySelector("p").textContent = member.role;
  const button = card.querySelector("button");
  button.setAttribute("aria-label", `Availability of ${member.name}`);
  button.addEventListener("click", () => toggle(member, card, button));
  paint(card, member);
  return card;
}

async function toggle(member, card, button) {
  if (button.disabled) return; // one request per member at a time
  button.disabled = true;
  card.classList.add("saving");
  errorBox.hidden = true;
  // The switch is not moved here. It only moves after the server replies.
  try {
    const saved = await api(`/members/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: !member.available }),
    });
    member.available = saved.available;
  } catch (error) {
    showError(`${member.name} was not updated. ${error.message}`);
    // The reply may have been lost after saving, so ask the database again.
    try {
      const fresh = await api("/members");
      member.available = fresh.find((m) => m.id === member.id).available;
    } catch {
      // Still offline: keep the last confirmed value.
    }
  }
  paint(card, member);
  updateCounts();
  card.classList.remove("saving");
  button.disabled = false;
}

async function load() {
  try {
    members = await api("/members");
    grid.append(...members.map(createCard));
    updateCounts();
  } catch (error) {
    showError(`${error.message} Refresh the page to try again.`);
  }
  document.getElementById("loading").hidden = true;
}

load();
