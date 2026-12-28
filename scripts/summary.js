/**
 * Initializes the summary page and its task statistics and user interface.
 */
async function initSummary() {
  checkAuth();
  if (!getUserData()) return;
  updateUserUI();
  initWelcome();
  initEmailRequestCount();
  await getTasks();
  updateSummary();
  window.matchMedia("(max-width: 390px)").addEventListener("change", updateUrgentDeadline);
  initCardLinks();
  setActiveLink();
}

/**
 * Updates the summary section of the page by calculating task statistics and displaying the most urgent task.
 * This function retrieves the summary elements from the DOM, calculates the summary statistics using the `calculateSummary` function, and updates the corresponding elements with the calculated values. It also determines the most urgent task and displays its due date in a human-readable format. If there are no urgent tasks, it displays a message indicating that there are no urgent tasks.
 */
function updateSummary() {
  if (!tasks || tasks.length === 0) return;

  const summary = calculateSummary(tasks);
  updateDOM(summary);
  updateUrgentDeadline();
}
