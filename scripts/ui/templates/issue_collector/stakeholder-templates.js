/**
 * Stakeholder templates for the issue collector.
 */
function welcomeMessageNormal() {
  return `
    <p class="stakeholder-headline">
      Easily create a ticket by sending a request — no extra steps needed.
    </p>
    <img
      src="../../assets/imgs/stakeholder-illustration.png"
      alt="Stakeholder illustration"
    />
    <div class="stakeholder-text-wrapper">
      <p class="stakeholder-text">
        On this platform, you can submit your feature requests via a request form. Our AI
        system will automatically generate a ticket with a deadline and priority level.
      </p>
      <p class="stakeholder-text">
        A total of 10 requests can be created per day. After this limit, a request can still
        be sent, but they will be manually reviewed by our team instead of generating AI
        tickets.
      </p>
    </div>
    <a
      href="../../pages/issue_collector/request.html"
      class="request-btn"
      id="login-stakeholder-button"
      >Create a request</a
    >
  `;
}

/**
 * Template for when the daily request limit has been reached.
 */
function welcomeMessageLimitReached() {
  return `
    <p class="request-limit-reached">The daily 10-request limit has been reached!</p>
    <img
      src="../../assets/imgs/stakeholder-illustration-second.png"
      alt="Stakeholder illustration"
    />
    <div class="stakeholder-text-wrapper">
      <p class="stakeholder-text">
        Need more? No worries &mdash; you can still send requests, but our team will
        review them manually instead of using AI to create tickets.
      </p>
    </div>
    <a
      href="../../pages/issue_collector/request.html"
      class="request-btn"
      id="login-stakeholder-button"
      >Create a request</a
    >
  `;
}

/**
 * Template for when the quota availability is unknown.
 */
function welcomeMessageQuotaUnknown() {
  return `
    <p class="stakeholder-headline">
      The availability of AI processing is currently unknown.
    </p>
    <img
      src="../../assets/imgs/stakeholder-illustration.png"
      alt="Stakeholder illustration"
    />
    <div class="stakeholder-text-wrapper">
      <p class="stakeholder-text">
        You can still send a request. It will be processed according to the available daily quota.
      </p>
    </div>
    <a
      href="../../pages/issue_collector/request.html"
      class="request-btn"
      id="login-stakeholder-button"
      >Create a request</a
    >
  `;
}
