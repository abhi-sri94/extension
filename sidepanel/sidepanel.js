// CreatorCRM - Side Panel Controller

// State Management
let currentProfile = null;
let saveTimeout = null;
let activeTabId = null;

// DOM Elements - Navigation
const tabActive = document.getElementById("tab-active");
const tabNetwork = document.getElementById("tab-network");
const sectionActive = document.getElementById("section-active");
const sectionNetwork = document.getElementById("section-network");
const themeToggleBtn = document.getElementById("theme-toggle");

// DOM Elements - Active Profile View
const activeEmptyState = document.getElementById("active-empty-state");
const activeProfileCard = document.getElementById("active-profile-card");
const profileAvatar = document.getElementById("profile-avatar");
const profilePlatformBadge = document.getElementById("profile-platform-badge");
const profileName = document.getElementById("profile-name");
const profileHandle = document.getElementById("profile-handle");
const profileLink = document.getElementById("profile-link");
const profileBio = document.getElementById("profile-bio");

// DOM Elements - CRM Controls
const contactCategorySelect = document.getElementById("contact-category");
const contactStatusSelect = document.getElementById("contact-status");
const contactNotes = document.getElementById("contact-notes");
const saveStatus = document.getElementById("save-status");
const contactReminder = document.getElementById("contact-reminder");
const setReminderBtn = document.getElementById("set-reminder-btn");
const activeReminderBadge = document.getElementById("active-reminder-badge");
const reminderTimeDisplay = document.getElementById("reminder-time-display");
const clearReminderBtn = document.getElementById("clear-reminder-btn");
const lastInteractionDisplay = document.getElementById("last-interaction-display");
const markInteractedBtn = document.getElementById("mark-interacted-btn");
const deleteContactBtn = document.getElementById("delete-contact-btn");

// DOM Elements - Network Dashboard View
const networkSearchInput = document.getElementById("network-search");
const categoryChips = document.getElementById("category-chips");
const networkEmptyState = document.getElementById("network-empty-state");
const contactsListContainer = document.getElementById("contacts-list");



// Initialize Theme
async function initTheme() {
  const { theme = 'dark' } = await chrome.storage.local.get('theme');
  document.documentElement.setAttribute('data-theme', theme);
  themeToggleBtn.addEventListener('click', async () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    await chrome.storage.local.set({ theme: newTheme });
  });
}

// Initialize Navigation Tabs
function initTabs() {
  tabActive.addEventListener("click", () => {
    tabActive.classList.add("active");
    tabNetwork.classList.remove("active");
    sectionActive.classList.add("active");
    sectionNetwork.classList.remove("active");
    checkActiveTabProfile();
  });

  tabNetwork.addEventListener("click", () => {
    tabNetwork.classList.add("active");
    tabActive.classList.remove("active");
    sectionNetwork.classList.add("active");
    sectionActive.classList.remove("active");
    renderNetworkContacts();
  });
}

// Generate unique ID for contact profile
function getContactId(platform, username) {
  return `${platform}:${username.toLowerCase()}`;
}

// Query Active Tab to Check and Parse Profile
async function checkActiveTabProfile() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) return;

    activeTabId = tab.id;

    // Check tab url first
    if (!tab.url || (!tab.url.includes("linkedin.com/in/") && !tab.url.includes("x.com/") && !tab.url.includes("twitter.com/"))) {
      showEmptyState();
      return;
    }

    // Request content script to return profile details
    chrome.tabs.sendMessage(tab.id, { action: "getProfileData" }, (response) => {
      // If error occurs or content script not loaded yet
      if (chrome.runtime.lastError || !response || !response.data) {
        showEmptyState();
        return;
      }

      handleProfileLoaded(response.data);
    });
  } catch (err) {
    console.error("Error checking active tab profile:", err);
    showEmptyState();
  }
}

// Show/Hide States
function showEmptyState() {
  activeEmptyState.classList.remove("hidden");
  activeProfileCard.classList.add("hidden");
  currentProfile = null;
}

// Render active profile details in UI
async function handleProfileLoaded(scrapedData) {
  if (!scrapedData) {
    showEmptyState();
    return;
  }

  const contactId = getContactId(scrapedData.platform, scrapedData.username);

  // Fetch from storage to check if this contact is already tracked
  const storageData = await chrome.storage.local.get(contactId);
  const existingContact = storageData[contactId];

  // Merge scraped data with saved CRM details
  currentProfile = existingContact || {
    id: contactId,
    platform: scrapedData.platform,
    username: scrapedData.username,
    name: scrapedData.name || scrapedData.username,
    bio: scrapedData.bio || "",
    avatarUrl: scrapedData.avatarUrl || "",
    category: "Other",
    status: "Cold",
    notes: "",
    lastInteraction: "Never",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  // If scraped data is newer/has avatar or bio, update the display fields and database if needed
  let needsAutoUpdateDb = false;

  if (scrapedData.name && (!currentProfile.name || currentProfile.name === currentProfile.username)) {
    currentProfile.name = scrapedData.name;
    needsAutoUpdateDb = true;
  } else if (scrapedData.name && currentProfile.name !== scrapedData.name) {
    // Also update name if it has changed on the profile page
    currentProfile.name = scrapedData.name;
    needsAutoUpdateDb = true;
  }

  if (scrapedData.bio && (!currentProfile.bio || currentProfile.bio.startsWith("No biography") || currentProfile.bio === "")) {
    currentProfile.bio = scrapedData.bio;
    needsAutoUpdateDb = true;
  } else if (scrapedData.bio && currentProfile.bio !== scrapedData.bio) {
    currentProfile.bio = scrapedData.bio;
    needsAutoUpdateDb = true;
  }

  if (scrapedData.avatarUrl && (!currentProfile.avatarUrl || currentProfile.avatarUrl.includes("data:image") || currentProfile.avatarUrl === "")) {
    currentProfile.avatarUrl = scrapedData.avatarUrl;
    needsAutoUpdateDb = true;
  } else if (scrapedData.avatarUrl && currentProfile.avatarUrl !== scrapedData.avatarUrl) {
    currentProfile.avatarUrl = scrapedData.avatarUrl;
    needsAutoUpdateDb = true;
  }

  // Update in DB if existing contact had fallbacks, but we've now scraped full details
  if (needsAutoUpdateDb && existingContact) {
    const autoSaveObj = {};
    autoSaveObj[currentProfile.id] = currentProfile;
    chrome.storage.local.set(autoSaveObj).catch(err => console.error("Error auto-updating database:", err));
  }

  // Show profile details
  profileName.innerText = currentProfile.name;
  profileHandle.innerText = `@${currentProfile.username}`;
  profileBio.innerText = currentProfile.bio || "No biography details parsed.";
  profileAvatar.src = currentProfile.avatarUrl || "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' fill='%2364748b'><rect width='100' height='100'/></svg>";

  // Platform badge
  if (currentProfile.platform === 'linkedin') {
    profilePlatformBadge.innerText = "in";
    profilePlatformBadge.style.backgroundColor = "#0a66c2";
    profileLink.href = `https://www.linkedin.com/in/${currentProfile.username}/`;
  } else {
    profilePlatformBadge.innerText = "𝕏";
    profilePlatformBadge.style.backgroundColor = "#000000";
    profileLink.href = `https://x.com/${currentProfile.username}`;
  }

  // Load CRM form inputs
  contactCategorySelect.value = currentProfile.category;
  contactStatusSelect.value = currentProfile.status;
  contactNotes.value = currentProfile.notes;

  // Delete button display
  if (existingContact) {
    deleteContactBtn.classList.remove("hidden");
  } else {
    deleteContactBtn.classList.add("hidden");
  }

  // Update timestamps displays
  updateInteractionDisplay();

  // Load reminder badge
  updateReminderUI();

  activeEmptyState.classList.add("hidden");
  activeProfileCard.classList.remove("hidden");
}

// Update Last Interaction UI Text
function updateInteractionDisplay() {
  if (!currentProfile) return;

  const rawDate = currentProfile.lastInteraction;
  if (rawDate === "Never") {
    lastInteractionDisplay.innerText = "Never";
  } else {
    try {
      const date = new Date(rawDate);
      lastInteractionDisplay.innerText = date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (e) {
      lastInteractionDisplay.innerText = rawDate;
    }
  }
}

// Update Reminder Badge in UI
function updateReminderUI() {
  if (!currentProfile) return;

  if (currentProfile.reminderDate) {
    try {
      const date = new Date(currentProfile.reminderDate);

      // Update form date picker value
      const offset = date.getTimezoneOffset();
      const localISO = new Date(date.getTime() - (offset * 60 * 1000)).toISOString().slice(0, 16);
      contactReminder.value = localISO;

      // Update badge text
      const timeStr = date.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      reminderTimeDisplay.innerText = timeStr;
      activeReminderBadge.classList.remove("hidden");
    } catch (e) {
      activeReminderBadge.classList.add("hidden");
    }
  } else {
    contactReminder.value = "";
    activeReminderBadge.classList.add("hidden");
  }
}

// Auto-save form inputs to local storage
function triggerAutoSave() {
  if (!currentProfile) return;

  saveStatus.innerText = "Saving...";
  saveStatus.className = "save-status show saving";

  if (saveTimeout) clearTimeout(saveTimeout);

  saveTimeout = setTimeout(async () => {
    currentProfile.category = contactCategorySelect.value;
    currentProfile.status = contactStatusSelect.value;
    currentProfile.notes = contactNotes.value;
    currentProfile.updatedAt = new Date().toISOString();

    const saveObj = {};
    saveObj[currentProfile.id] = currentProfile;

    try {
      await chrome.storage.local.set(saveObj);
      saveStatus.innerText = "Saved";
      saveStatus.className = "save-status show";
      deleteContactBtn.classList.remove("hidden");

      // Update badge colors/badge state if changed to Follow-up status without alarm
      if (currentProfile.status === 'Follow-up Scheduled' && !currentProfile.reminderDate) {
        // Just trigger a mild notice or let it be
      }

      setTimeout(() => {
        if (saveStatus.innerText === "Saved") {
          saveStatus.className = "save-status";
        }
      }, 2000);
    } catch (err) {
      console.error("Save error:", err);
      saveStatus.innerText = "Error";
      saveStatus.className = "save-status show";
    }
  }, 600);
}

// Event Listeners for active card form edits
function initFormControls() {
  contactCategorySelect.addEventListener("change", triggerAutoSave);
  contactStatusSelect.addEventListener("change", triggerAutoSave);
  contactNotes.addEventListener("input", triggerAutoSave);

  // Mark Interacted Now Button
  markInteractedBtn.addEventListener("click", async () => {
    if (!currentProfile) return;
    currentProfile.lastInteraction = new Date().toISOString();
    updateInteractionDisplay();
    triggerAutoSave();
  });

  // Set Reminder Alarm
  setReminderBtn.addEventListener("click", async () => {
    if (!currentProfile || !contactReminder.value) return;

    const selectedTime = new Date(contactReminder.value).getTime();
    const now = Date.now();

    if (selectedTime <= now) {
      alert("Please select a future date and time for the follow-up reminder.");
      return;
    }

    const alarmName = `followup:${currentProfile.id}`;
    console.log(`⏰ Attempting to create browser alarm: "${alarmName}"`);
    console.log(`   - Scheduled for: ${new Date(selectedTime).toLocaleString()}`);
    console.log(`   - Current time:  ${new Date(now).toLocaleString()}`);
    console.log(`   - Time difference: ${Math.round((selectedTime - now) / 1000)} seconds`);

    try {
      // Create chrome alarm
      await chrome.alarms.create(alarmName, { when: selectedTime });
      console.log("✅ Alarm created successfully in Brave's scheduler!");

      // Save to profile metadata
      currentProfile.reminderDate = new Date(selectedTime).toISOString();
      if (currentProfile.status === 'Cold') {
        currentProfile.status = 'Follow-up Scheduled';
        contactStatusSelect.value = 'Follow-up Scheduled';
      }

      updateReminderUI();
      triggerAutoSave();
    } catch (err) {
      console.error("❌ Error setting alarm:", err);
      alert("Failed to schedule browser alarm. Check permissions.");
    }
  });

  // Clear Reminder Alarm
  clearReminderBtn.addEventListener("click", async () => {
    if (!currentProfile) return;

    const alarmName = `followup:${currentProfile.id}`;
    console.log(`⏰ Clearing browser alarm: "${alarmName}"`);

    try {
      const cleared = await chrome.alarms.clear(alarmName);
      console.log(`🗑️ Alarm clear result:`, cleared);
      currentProfile.reminderDate = undefined;
      updateReminderUI();
      triggerAutoSave();
    } catch (err) {
      console.error("❌ Error clearing alarm:", err);
    }
  });

  // Delete Contact completely from CRM
  deleteContactBtn.addEventListener("click", async () => {
    if (!currentProfile) return;

    const confirmDelete = confirm(`Are you sure you want to remove ${currentProfile.name} from CreatorCRM?`);
    if (!confirmDelete) return;

    const alarmName = `followup:${currentProfile.id}`;

    try {
      // Clear alarms
      await chrome.alarms.clear(alarmName);

      // Delete record from storage
      await chrome.storage.local.remove(currentProfile.id);

      // Reset view
      await checkActiveTabProfile();
    } catch (err) {
      console.error("Error deleting contact:", err);
    }
  });
}

// Render Dashboard View (My Network list)
async function renderNetworkContacts() {
  try {
    const allData = await chrome.storage.local.get(null);
    const searchQuery = networkSearchInput.value.toLowerCase().trim();

    // Find active category filter chip
    const activeChip = categoryChips.querySelector(".chip.active");
    const categoryFilter = activeChip ? activeChip.getAttribute("data-category") : "all";

    // Extract contact records (ignore non-contact keys like "theme")
    const contacts = Object.values(allData).filter(item => {
      return item && typeof item === 'object' && item.id && item.platform && item.username;
    });

    // Filter contacts by search query & category tag
    const filteredContacts = contacts.filter(contact => {
      const matchesSearch = contact.name.toLowerCase().includes(searchQuery) ||
        contact.username.toLowerCase().includes(searchQuery) ||
        (contact.notes && contact.notes.toLowerCase().includes(searchQuery)) ||
        (contact.bio && contact.bio.toLowerCase().includes(searchQuery));

      const matchesCategory = categoryFilter === "all" || contact.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });

    // Sort contacts by updatedAt descending
    filteredContacts.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    // Render list
    contactsListContainer.innerHTML = "";

    if (filteredContacts.length === 0) {
      networkEmptyState.classList.remove("hidden");
      return;
    }

    networkEmptyState.classList.add("hidden");

    filteredContacts.forEach(contact => {
      const li = document.createElement("li");
      li.className = "contact-item-card";

      // Format notes snippet
      const noteSnippet = contact.notes ? contact.notes : "No notes written yet.";

      // Map badge color classes
      let statusClass = "status-cold";
      if (contact.status === "Warm") statusClass = "status-warm";
      if (contact.status === "Connected") statusClass = "status-connected";
      if (contact.status === "Follow-up Scheduled") statusClass = "status-followup";

      // Platform text
      const platformChar = contact.platform === 'linkedin' ? 'in' : '𝕏';

      li.innerHTML = `
        <img class="contact-avatar" src="${contact.avatarUrl || 'data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'50\' height=\'50\' fill=\'%2364748b\'><rect width=\'50\' height=\'50\'/></svg>'}" alt="${contact.name}">
        <div class="contact-item-info">
          <div class="contact-item-header">
            <span class="contact-item-name">${contact.name}</span>
            <span class="contact-item-username">${platformChar} @${contact.username}</span>
          </div>
          <p class="contact-item-notes">${noteSnippet}</p>
          <div class="badge-row">
            <span class="tag-badge category">${contact.category}</span>
            <span class="tag-badge ${statusClass}">${contact.status}</span>
            ${contact.reminderDate ? '<span class="tag-badge status-followup">🔔 Reminder Set</span>' : ''}
          </div>
        </div>
      `;

      // Handle card click: load details in Active Profile view tab
      li.addEventListener("click", () => {
        tabActive.click();
        handleProfileLoaded(contact);
      });

      contactsListContainer.appendChild(li);
    });

  } catch (err) {
    console.error("Error rendering network contacts:", err);
  }
}

// Initialize Search & Category Filter Actions
function initNetworkControls() {
  networkSearchInput.addEventListener("input", renderNetworkContacts);

  categoryChips.querySelectorAll(".chip").forEach(chip => {
    chip.addEventListener("click", (e) => {
      categoryChips.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
      e.target.classList.add("active");
      renderNetworkContacts();
    });
  });
}

// Listen for message broadcasts from content script
function initMessageReceivers() {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "profileChanged") {
      // Only auto-update active panel view if we are on the Active Tab
      if (sender.tab && sender.tab.active) {
        handleProfileLoaded(message.data);
      }
    } else if (message.action === "profileCleared") {
      if (sender.tab && sender.tab.active) {
        showEmptyState();
      }
    }
  });

  // Check profile state when active tab is switched in the browser window
  chrome.tabs.onActivated.addListener(async (activeInfo) => {
    if (tabActive.classList.contains("active")) {
      await checkActiveTabProfile();
    }
  });

  // Check profile state when browser window focus changes
  chrome.windows.onFocusChanged.addListener(async (windowId) => {
    if (windowId === chrome.windows.WINDOW_ID_NONE) return;
    if (tabActive.classList.contains("active")) {
      await checkActiveTabProfile();
    }
  });
}



// Run Initializations
document.addEventListener("DOMContentLoaded", async () => {
  await initTheme();
  initTabs();
  initFormControls();
  initNetworkControls();
  initMessageReceivers();

  
  // Perform first run check
  await checkActiveTabProfile();
});
