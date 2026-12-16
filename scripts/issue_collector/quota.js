async function getDailyQuota() {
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

  return { limit, used };
}
