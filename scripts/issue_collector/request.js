const emailInput = document.getElementById("email");
const emailError = document.getElementById("email-error");

function updateFieldValidation(input, error, message) {
  const valid = input.validity.valid;

  input.classList.toggle("input-error", !valid);
  input.setAttribute("aria-invalid", String(!valid));
  error.hidden = valid;
  error.textContent = valid ? "" : message;
}

function validateRequestEmail() {
  updateFieldValidation(emailInput, emailError, "Bitte eine gültige E-Mail-Adresse eingeben.");
}

emailInput.addEventListener("blur", validateRequestEmail);
emailInput.addEventListener("input", () => {
  if (emailInput.getAttribute("aria-invalid") === "true") {
    validateRequestEmail();
  }
});

[
  ["name", "Bitte einen Namen eingeben."],
  ["subject", "Bitte einen Betreff eingeben."],
  ["request", "Bitte eine Anfrage eingeben."],
].forEach(([id, message]) => {
  const input = document.getElementById(id);
  const error = document.getElementById(`${id}-error`);
  const validate = () => updateFieldValidation(input, error, message);

  input.addEventListener("blur", validate);
  input.addEventListener("invalid", validate);
  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") validate();
  });
});

document.getElementById("request-form").addEventListener("submit", async function (e) {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());
  const submitButton = form.querySelector(".submit-btn");
  const status = document.getElementById("request-status");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  data.email = data.email.trim();

  if (!emailPattern.test(data.email)) {
    status.textContent = "Bitte eine gültige E-Mail-Adresse eingeben.";
    status.className = "request-status error";
    return;
  }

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
