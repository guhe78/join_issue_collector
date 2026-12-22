const quotaDisplay = document.getElementById("daily-request-limit");
const messageWrapper = document.getElementById("message-wrapper");
let limitReached = null;

messageWrapper.innerHTML = welcomeMessageQuotaUnknown();
document.querySelector(".back-arrow").innerHTML = arrowLeftIcon();

/**
 * Loads the daily quota and updates the welcome message and usage display.
 * @returns {Promise<void>}
 */
async function updateQuota() {
  try {
    const { limit, used } = await getDailyQuota();
    updateWelcomeMessage(used >= limit);
    displayQuota(used, limit);
  } catch (error) {
    console.error("Could not load daily quota:", error);
    updateWelcomeMessage(null);
    quotaDisplay.textContent = "Request usage could not be loaded.";
    quotaDisplay.classList.remove("limit-reached");
  }
}

/**
 * Updates the welcome message when the daily limit status changes.
 * @param {boolean|null} reached - Whether the daily limit has been reached, or null if unknown.
 * @returns {void}
 */
function updateWelcomeMessage(reached) {
  if (reached === limitReached) return;
  messageWrapper.innerHTML =
    reached === null
      ? welcomeMessageQuotaUnknown()
      : reached ? welcomeMessageLimitReached() : welcomeMessageNormal();
  limitReached = reached;
}

/**
 * Displays the number of used requests and the daily limit.
 * @param {number} used - Number of requests used today.
 * @param {number} limit - Maximum number of AI requests per day.
 * @returns {void}
 */
function displayQuota(used, limit) {
  quotaDisplay.classList.toggle("limit-reached", used >= limit);

  const usedCount = document.createElement("span");
  const limitCount = document.createElement("span");
  usedCount.className = "used-count";
  limitCount.className = "limit-count";
  usedCount.textContent = used;
  limitCount.textContent = limit;
  quotaDisplay.replaceChildren(usedCount, " of ", limitCount, " requests used today");
}

window.addEventListener("pageshow", updateQuota);
setInterval(() => {
  if (!document.hidden) updateQuota();
}, 30000);
