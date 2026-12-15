const quotaDisplay = document.getElementById("daily-request-limit");

async function updateQuota() {
  try {
    const url = new URL("quota", CONFIG.WEBHOOK_URL);
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error(`Quota request failed: ${response.status}`);

    const { limit, used } = await response.json();
    if (
      !Number.isInteger(limit) ||
      !Number.isInteger(used) ||
      limit < 0 ||
      used < 0 ||
      used > limit
    ) {
      throw new Error("Invalid quota response");
    }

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
