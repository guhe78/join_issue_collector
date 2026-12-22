const emailInput = document.getElementById("email");
const emailError = document.getElementById("email-error");
const requiredFields = [
  ["name", "Please enter a name."],
  ["subject", "Please enter a subject line."],
  ["request", "Please enter a request."],
];

/**
 * Displays or clears a field's validation error.
 * @param {HTMLInputElement|HTMLTextAreaElement} input - Field to validate.
 * @param {HTMLElement} error - Element displaying the validation message.
 * @param {string} message - Message to display when the field is invalid.
 * @returns {boolean} Whether the field is valid and contains non-whitespace characters.
 */
function updateFieldValidation(input, error, message) {
  const valid = input.validity.valid && input.value.trim().length > 0;

  input.classList.toggle("input-error", !valid);
  input.setAttribute("aria-invalid", String(!valid));
  error.hidden = valid;
  error.textContent = valid ? "" : message;
  return valid;
}

/**
 * Validates the email field and updates its error message.
 * @returns {void}
 */
function validateRequestEmail() {
  updateFieldValidation(emailInput, emailError, "Please enter a valid email address.");
}

/**
 * Adds event listeners to the email input field for validation.
 */
emailInput.addEventListener("blur", validateRequestEmail);
emailInput.addEventListener("input", () => {
  if (emailInput.getAttribute("aria-invalid") === "true") {
    validateRequestEmail();
  }
});

/**
 * Adds event listeners to the name, subject, and request input fields for validation.
 */
requiredFields.forEach(([id, message]) => {
  const input = document.getElementById(id);
  const error = document.getElementById(`${id}-error`);
  const validate = () => updateFieldValidation(input, error, message);

  input.addEventListener("blur", validate);
  input.addEventListener("invalid", validate);
  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") validate();
  });
});

document.getElementById("request-form").addEventListener("submit", handleRequestSubmit);

/**
 * Validates required text fields, including whitespace-only values.
 * @returns {boolean} Whether all required text fields are valid.
 */
function validateRequiredFields() {
  let valid = true;
  requiredFields.forEach(([id, message]) => {
    const input = document.getElementById(id);
    const error = document.getElementById(`${id}-error`);
    if (!updateFieldValidation(input, error, message)) valid = false;
  });
  return valid;
}

/**
 * Normalizes and validates the email, then submits the request and displays the result.
 * @param {Event} event - Submit event from the request form.
 * @returns {Promise<void>}
 */
async function handleRequestSubmit(event) {
  event.preventDefault();
  if (!validateRequiredFields()) return;

  const form = event.target;
  const data = getRequestData(form);
  const submitButton = form.querySelector(".submit-btn");
  const status = document.getElementById("request-status");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  if (!emailPattern.test(data.email)) {
    showRequestStatus(status, "Please enter a valid email address", "error");
    return;
  }

  try {
    submitButton.disabled = true;
    const response = await sendRequest(data);
    await handleRequestResponse(response, form, status, submitButton);
  } catch (error) {
    console.error("Request submission failed:", error);
    showRequestStatus(status, "Connection error to n8n.", "error");
    submitButton.disabled = false;
  }
}

/**
 * Collects form values and trims and lowercases the email address.
 * @param {HTMLFormElement} form - Request form to read.
 * @returns {Object<string, FormDataEntryValue>} Form values indexed by field name.
 */
function getRequestData(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  data.email = data.email.trim().toLowerCase();
  return data;
}

/**
 * Sends the collected form values to the configured webhook.
 * @param {Object<string, FormDataEntryValue>} data - Request form values.
 * @returns {Promise<Response>} Webhook response.
 */
function sendRequest(data) {
  return fetch(CONFIG.WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

/**
 * Displays the webhook result, confirming forwarded requests from the quota response.
 * @param {Response} response - Webhook response.
 * @param {HTMLFormElement} form - Submitted request form.
 * @param {HTMLElement} status - Status message element.
 * @param {HTMLButtonElement} submitButton - Button to re-enable after an error.
 * @returns {Promise<void>}
 */
async function handleRequestResponse(response, form, status, submitButton) {
  if (response.ok) {
    completeRequest(form, status, "Your request was sent successfully.");
    return;
  }

  if (response.status === 429) {
    const details = await getQuotaExceededMessage(response);
    if (details) {
      completeRequest(form, status, `Your request was sent successfully. ${details}`);
    } else {
      showRequestStatus(
        status,
        "Could not confirm that your request was sent. Please check with the team before retrying.",
        "error"
      );
      submitButton.disabled = false;
    }
    return;
  }

  const message = await getResponseMessage(response, "Error sending the data.");
  showRequestStatus(status, message, "error");
  submitButton.disabled = false;
}

/**
 * Recognizes the quota-exceeded response sent after the request is forwarded.
 * @param {Response} response - Webhook response.
 * @returns {Promise<string|null>} The quota message, or null if forwarding is unconfirmed.
 */
async function getQuotaExceededMessage(response) {
  try {
    const result = await response.json();
    const message = "Das Tageslimit von 10 Anfragen wurde erreicht.";
    return result?.success === false && result?.remaining === 0 && result?.message === message
      ? message
      : null;
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    console.warn("Could not read quota response:", error);
    return null;
  }
}

/**
 * Reads a response's JSON message or returns the fallback if it is missing or unreadable.
 * @param {Response} response - Response whose body contains the message.
 * @param {string} fallback - Message to use when no response message is available.
 * @returns {Promise<string>} Response message or fallback.
 */
async function getResponseMessage(response, fallback) {
  try {
    const result = await response.json();
    return result.message || fallback;
  } catch (error) {
    console.warn("Could not read request response message:", error);
    return fallback;
  }
}

/**
 * Hides the form, displays the success message, and redirects after three seconds.
 * @param {HTMLFormElement} form - Submitted request form.
 * @param {HTMLElement} status - Status message element.
 * @param {string} message - Success message to display.
 * @returns {void}
 */
function completeRequest(form, status, message) {
  form.style.display = "none";
  showRequestStatus(status, message, "success");
  setTimeout(() => {
    window.location.href = "../../index.html";
  }, 3000);
}

/**
 * Displays a request status message with its success or error styling.
 * @param {HTMLElement} status - Status message element.
 * @param {string} message - Message to display.
 * @param {"success"|"error"} type - Status style.
 * @returns {void}
 */
function showRequestStatus(status, message, type) {
  status.textContent = message;
  status.className = `request-status ${type}`;
}
