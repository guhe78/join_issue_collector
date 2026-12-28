/**
 * Updates the user's profile and greeting.
 * @returns {void}
 */
function updateUserUI() {
  const user = getUserData();
  renderLoginInitials();
  document.getElementById("user-name").textContent = user.isGuest ? "" : user.name;
  document.querySelector(".welcome-section h2").textContent = user.isGuest
    ? "Good morning"
    : "Good morning,";
}

function initWelcome() {
  if (!window.matchMedia("(max-width: 1100px)").matches) return;

  const section = document.querySelector(".summary-section");
  section.classList.add("welcome-splash");
  setTimeout(() => {
    section.classList.add("welcome-fading");
    setTimeout(() => {
      section.classList.remove("welcome-splash", "welcome-fading");
    }, 500);
  }, 2000);
}

function initEmailRequestCount() {
  updateEmailRequestCount();
  setInterval(() => {
    if (!document.hidden) updateEmailRequestCount();
  }, 30000);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) updateEmailRequestCount();
  });
}

async function updateEmailRequestCount() {
  const count = document.getElementById("email-request-count");
  const error = document.getElementById("email-request-error");

  try {
    const { used } = await getDailyQuota();
    count.textContent = used;
    error.hidden = true;
  } catch (reason) {
    console.error("Could not load daily email request count:", reason);
    count.textContent = "–";
    error.hidden = false;
  }
}

/**
 * Updates the DOM elements with the provided summary statistics.
 * @param {Object} summary - The summary object containing task statistics.
 */
function updateDOM(summary) {
  document.getElementById("todo-count").textContent = summary.todo;
  document.getElementById("done-count").textContent = summary.done;
  document.getElementById("progress-count").textContent = summary.inProgress;
  document.getElementById("feedback-count").textContent = summary.review;
  document.getElementById("board-count").textContent = summary.total;
  document.getElementById("urgent-count").textContent = summary.urgent;
}

/**
 * Updates the summary section of the page by calculating task statistics and displaying the most urgent task. This function retrieves the summary elements from the DOM, calculates the summary statistics using the `calculateSummary` function, and updates the corresponding elements with the calculated values. It also determines the most urgent task and displays its due date in a human-readable format. If there are no urgent tasks, it displays a message indicating that there are no urgent tasks.
 * @returns {void}
 */
function updateSummary() {
  if (!tasks || tasks.length === 0) return;

  const summary = calculateSummary(tasks);

  updateDOM(summary);
  updateUrgentDeadline();
}

/**
 * Updates the urgent deadline section of the summary.
 * @returns {void}
 */
function updateUrgentDeadline() {
  const urgentDateEl = document.getElementById("urgent-date");
  if (!urgentDateEl) return;

  const mostUrgent = getMostUrgentTask(tasks);
  if (!mostUrgent) {
    urgentDateEl.textContent = "No urgent tasks";
    return;
  }

  const useShortMonth = window.matchMedia("(max-width: 390px)").matches;
  urgentDateEl.textContent = formatDate(mostUrgent.due_date, useShortMonth);
}

/**
 * Initializes the card links on the summary page by adding click event listeners to each card element. When a card is clicked, it navigates the user to the corresponding section of the board page based on the card's status (e.g., todo, done, in progress, review). This function enhances the interactivity of the summary page by allowing users to quickly access specific task categories directly from the summary cards.
 * @returns {void}
 */
function initCardLinks() {
  document.querySelectorAll(".summary-container .card").forEach((card) => {
    card.addEventListener("click", () => handleCardClick(card));
  });
}

/**
 * Handles the click event for a card element and navigates to the corresponding section of the board page.
 * @param {HTMLElement} card - The card element that was clicked.
 */
function handleCardClick(card) {
  let url = "board.html";
  if (card.classList.contains("todo")) {
    url += "#todo";
  } else if (card.classList.contains("done")) {
    url += "#done";
  } else if (card.classList.contains("progress")) {
    url += "#inProgress";
  } else if (card.classList.contains("feedback")) {
    url += "#review";
  }
  window.location.href = url;
}
