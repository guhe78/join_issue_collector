/**
 * Fetches the daily quota for requests.
 * @returns {Promise<{limit: number, used: number}>} The daily quota and used count.
 * @throws {Error} If the quota request fails or the response is invalid.
 */
async function getDailyQuota() {
  const url = new URL("quota", CONFIG.WEBHOOK_URL);
  const response = await fetch(CONFIG.QUOTA_URL, { cache: "no-store" });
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
