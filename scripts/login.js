const DOM = {
  formLoginEl: document.getElementById("login-form"),
  warningMessageLoginEl: document.getElementById("warning-login"),
  loginButtonEl: document.getElementById("login-button"),
  loginGuestButtonEl: document.getElementById("login-guest-button"),
  emailLoginEl: document.getElementById("email-login"),
  passwordLoginEl: document.getElementById("password-login"),
};

DOM.formLoginEl.addEventListener("submit", async (event) => {
  await userLogin(event);
});
DOM.loginGuestButtonEl.addEventListener("click", () => {
  loginGuest();
  window.location.href = "../pages/summary.html";
});

/**
 * Handles the user login process by validating the input, checking the user credentials, and redirecting to the summary page if successful.
 * @param {Event} event - The form submission event.
 * @returns {Promise<void>}
 */
async function userLogin(event) {
  event.preventDefault();
  const loginData = getLoginInput();
  const users = await loadUsers();
  const user = validateUser(users, loginData);

  if (!user) {
    showLoginError();
    return;
  }
  persistUser(user);
  window.location.href = "../pages/summary.html";
}

/**
 * Retrieves the login input values from the form.
 * @returns {Object} - An object containing the user's email and password.
 */
function getLoginInput() {
  return {
    userEmail: DOM.emailLoginEl.value,
    userPassword: DOM.passwordLoginEl.value,
  };
}

/**
 * Clears the input fields and warning messages in the login form. This function is called after a successful login or when the user cancels the login operation to reset the form to its initial state.
 * @returns {void}
 */
function clearInputs() {
  DOM.emailLoginEl.value = "";
  DOM.passwordLoginEl.value = "";
  DOM.warningMessageLoginEl.innerHTML = "";
}
