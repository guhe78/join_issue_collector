const quotaDisplay = document.getElementById("daily-request-limit");

async function updateQuota() {
  try {
    const { limit, used } = await getDailyQuota();

    const usedCount = document.createElement("b");
    const limitCount = document.createElement("b");
    usedCount.textContent = used;
    limitCount.textContent = limit;
    quotaDisplay.replaceChildren(usedCount, " of ", limitCount, " requests used today");
  } catch (error) {
    console.error("Could not load daily quota:", error);
    quotaDisplay.textContent = "Request usage could not be loaded.";
  }
}

window.addEventListener("pageshow", updateQuota);
setInterval(() => {
  if (!document.hidden) updateQuota();
}, 30000);
