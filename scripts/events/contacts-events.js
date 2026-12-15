/**
 * Initializes event listeners for contact form field validation.
 * Attaches input event listeners to the name, email, and phone fields.
 */
function initEvents() {
  DOM.contactNameEl.addEventListener("blur", validateName);
  DOM.contactEmailEl.addEventListener("blur", validateEmail);
  DOM.contactPhoneEl.addEventListener("blur", validatePhone);
}
