document.getElementById("request-form").addEventListener("submit", async function (e) {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());
  const submitButton = form.querySelector(".submit-btn");
  const status = document.getElementById("request-status");

  try {
    submitButton.disabled = true;
    const response = await fetch(CONFIG.WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (response.ok || response.status === 429) {
      let message = "Your request was sent successfully.";

      if (response.status === 429) {
        try {
          const result = await response.json();
          message = result.message
            ? `Your request was sent successfully. ${result.message}`
            : "Your request was sent successfully. The daily AI limit has been reached.";
        } catch {
          message = "Your request was sent successfully. The daily AI limit has been reached.";
        }
      }

      form.style.display = "none";
      status.textContent = message;
      status.className = "request-status success";

      setTimeout(() => {
        window.location.href = "/";
      }, 3000);
    } else {
      let message = "Fehler beim Senden der Daten.";

      try {
        const result = await response.json();
        if (result.message) message = result.message;
      } catch {
        // The server did not return a JSON error body.
      }

      status.textContent = message;
      status.className = "request-status error";
      submitButton.disabled = false;
    }
  } catch (error) {
    status.textContent = "Verbindungsfehler zu n8n.";
    status.className = "request-status error";
    submitButton.disabled = false;
  }
});
