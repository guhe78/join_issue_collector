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
  if (DOM.loginButtonEl.disabled) return;
  DOM.loginButtonEl.disabled = true;
  DOM.loginGuestButtonEl.disabled = true;
  DOM.warningMessageLoginEl.textContent = "";
  try {
    const loginData = getLoginInput();
    const users = await loadUsers();
    const user = validateUser(users, loginData);
    if (!user) {
      showLoginError();
      return;
    }
    await ensureMemberContact(user);
    persistUser(user);
    window.location.href = "../pages/summary.html";
  } catch (error) {
    console.error("Login failed:", error);
    DOM.warningMessageLoginEl.textContent =
      error.name === "DuplicateContactError"
        ? "Multiple contacts have your email address. Please resolve the duplicates."
        : "Login or contact setup failed. Please try again.";
  } finally {
    DOM.loginButtonEl.disabled = false;
    DOM.loginGuestButtonEl.disabled = false;
  }
}

async function ensureMemberContact(user) {
  if (!normalizeEmail(user.userEmail)) {
    throw new Error("Member email is missing");
  }
  const response = await fetch(BASE_URL + "contacts.json");
  if (!response.ok) {
    throw new Error(`Could not load contacts: ${response.status}`);
  }
  const data = await response.json();
  if (data !== null && (typeof data !== "object" || Array.isArray(data))) {
    throw new Error("Invalid contacts data");
  }
  const matchingContacts = findContactsByEmail(
    data ? makeArray(data) : [],
    user.userEmail,
  );
  if (matchingContacts.length > 1) {
    const error = new Error("Multiple contacts have the member's email address");
    error.name = "DuplicateContactError";
    throw error;
  }
  if (matchingContacts.length === 0) {
    await postData("contacts", {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.userEmail.trim(),
      phone: "",
      badgeColor: getRandomColor(),
    });
  }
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
