/**
 * Generates the HTML markup for the task detail dialog.
 * @param {Object} task - The task shown in the detail view.
 * @param {string} task.firebaseKey - Unique task ID.
 * @param {string} task.category - Task category label.
 * @param {string} task.title - Task title.
 * @param {string} task.description - Task description.
 * @param {string} task.priority - Task priority key.
 * @param {string} [task.creator] - Creator type, either member or extern.
 * @param {string} [task.creator_name] - Name of the task creator, if available.
 * @param {string} [task.creator_email] - Stakeholder email, if available.
 * @param {string} [task.creator_contact_id] - Firebase key of the creator's contact.
 * @param {Object} [task.assigned_to] - Assigned contact IDs.
 * @param {Object} [task.subtasks] - Subtask object map.
 * @param {string} categoryClass - CSS class derived from the task category.
 * @returns {string} The detail dialog HTML string.
 */
function dialogTemplate(task, categoryClass) {
  return `
    <div class="task-card-detail detail-dialog" onclick="event.stopPropagation()">
      <div class="detail-header">
        <div class="task-category-indicator">
          <div class="category-badge ${categoryClass}">${task.category}</div>
          ${task.author_id === "n8n" ? '<img class="ai-generated-image" src="../assets/imgs/ai_generated.svg" alt="AI generated" />' : ""}
        </div>
        <button class="close-btn" onclick="closeTaskDialog()">
          <img src="../assets/imgs/close.png" alt="Close" />
        </button>
      </div>
      <div class="detail-scroll-content">
        <h1 class="detail-title">${task.title}</h1>
        <p class="detail-description">${task.description}</p>
        <div class="detail-info-creator">
          <span class="detail-label creator-label">Creator:</span>
          ${creatorDetailsTemplate(task)}
        </div>
        <div class="detail-info-due-date">
          <span class="detail-label">Due date:</span>
          <span>${reformatDate(task)}</span>
        </div>
        <div class="detail-info-priority">
          <span class="detail-label">Priority:</span>
          <div class="priority-badge-detail">
            ${formatPriority(task)}
            <img src="../assets/imgs/prio-${task.priority}.svg" alt="Priority icon" />
          </div>
        </div>
        <div class="detail-assigned-section">
          <span class="detail-label">Assigned To:</span>
          <div class="detail-contacts-list">
            ${generateDetailedContactsHtml(task.assigned_to)}
          </div>
        </div>
        <div class="detail-subtasks-section">
          <span class="detail-label">Subtasks</span>
          <div class="detail-subtasks-list">
            ${generateDetailedSubtasksHtml(task.firebaseKey, task.subtasks)}
          </div>
        </div>
        </div>
        <div class="detail-footer">
          <button onclick="deleteTask('tasks', '${task.firebaseKey}'), closeTaskDialog()" class="action-btn">
            <img src="../assets/imgs/delete.png" alt="delete button icon" /> Delete
          </button>
          <div class="footer-divider"></div>
          <button onclick="editTask('${task.firebaseKey}')" class="action-btn">
            <img src="../assets/imgs/edit.png" /> Edit
          </button>
        </div>
      </div>
    </div>
  `;
}

function creatorDetailsTemplate(task) {
  const name = document.createElement("span");
  name.textContent = task.creator_name || "Unknown";

  if (task.creator === "member") {
    return `
    
    <div class="creator-member">
        <img src="../assets/imgs/member.svg" alt="" />
        <span>Member</span>
      </div>
    ${name.outerHTML}
    <div class="creator-email">
      ${creatorProfileButton(task)}
    </div>
      `;
  }
  if (task.creator === "extern" || task.author_id === "n8n") {
    const email = typeof task.creator_email === "string" ? task.creator_email.trim() : "";
    const emailLink =
      task.author_id === "n8n" && email
        ? `<a class="action-btn creator-email-link" href="mailto:${encodeURIComponent(email).replace("%40", "@")}">
          <img src="../assets/imgs/attach_email.png" alt="" />E-mail
        </a>`
        : "";
    return `
      <div class="creator-extern">
        <img src="../assets/imgs/extern.svg" alt="" />
        <span>Extern</span>
      </div>${task.creator_name || task.author_id === "n8n" ? name.outerHTML : ""}
      <div class="creator-email">${emailLink}</div>`;
  }
  return "<span>Unknown</span>";
}

function creatorProfileButton(task) {
  const contact = findCreatorContact(task);
  const buttonContent = `
    <img src="../assets/imgs/person.svg" alt="" />
    <span>Profil</span>`;

  if (!contact) {
    return `<button type="button" class="action-btn creator-email-link creator-profile-disabled" disabled aria-disabled="true">${buttonContent}</button>`;
  }

  return `<a class="action-btn creator-email-link" href="${getCreatorContactUrl(contact)}">${buttonContent}</a>`;
}

function findCreatorContact(task) {
  const availableContacts = Array.isArray(contacts) ? contacts : [];
  const contactById = task.creator_contact_id
    ? availableContacts.find(
        (contact) => contact.firebaseKey === task.creator_contact_id,
      )
    : null;
  if (contactById) return contactById;

  const creatorEmail =
    typeof task.creator_email === "string"
      ? task.creator_email.trim().toLowerCase()
      : "";
  if (creatorEmail) {
    const contactByEmail = availableContacts.find(
      (contact) =>
        typeof contact.email === "string" &&
        contact.email.trim().toLowerCase() === creatorEmail,
    );
    if (contactByEmail) return contactByEmail;
  }

  const creatorName = task.creator_name
    ?.trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
  if (!creatorName) return null;

  const matchingNames = availableContacts.filter(
    (contact) =>
      `${contact.firstName} ${contact.lastName}`
        .trim()
        .replace(/\s+/g, " ")
        .toLowerCase() === creatorName,
  );
  return matchingNames.length === 1 ? matchingNames[0] : null;
}

function getCreatorContactUrl(contact) {
  const params = new URLSearchParams();
  params.set("contactId", contact.firebaseKey);
  return `contacts.html?${params.toString()}`;
}
