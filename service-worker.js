// Configure side panel to open when clicking the extension icon
chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })
    .catch((error) => console.error("Error setting panel behavior:", error));
});

// Handle follow-up alarms
chrome.alarms.onAlarm.addListener(async (alarm) => {
  console.log("⏰ Background alarm fired:", alarm.name, "at", new Date().toLocaleString());
  
  if (alarm.name.startsWith("followup:")) {
    const contactId = alarm.name.replace("followup:", "");
    console.log("🔍 Fetching contact details for ID:", contactId);
    
    try {
      const data = await chrome.storage.local.get(contactId);
      const contact = data[contactId];
      
      if (contact) {
        console.log("📦 Loaded contact from storage:", contact.name);
        
        chrome.notifications.create(`notify:${contactId}`, {
          type: "basic",
          iconUrl: chrome.runtime.getURL("icon.png"),
          title: `Follow up with ${contact.name}`,
          message: contact.notes ? `Notes: ${contact.notes.substring(0, 80)}...` : `Reach out to @${contact.username} today!`,
          requireInteraction: true,
          buttons: [
            { title: `Open ${contact.platform === 'linkedin' ? 'LinkedIn' : 'X'}` }
          ]
        }, (notificationId) => {
          if (chrome.runtime.lastError) {
            console.error("❌ Notification creation error:", chrome.runtime.lastError.message);
          } else {
            console.log("✅ Notification successfully displayed! ID:", notificationId);
          }
        });
      } else {
        console.warn("⚠️ Contact not found in local storage for alarm:", contactId);
      }
    } catch (err) {
      console.error("❌ Error handling alarm background process:", err);
    }
  }
});

// Handle notification button clicks to navigate to the profile
chrome.notifications.onButtonClicked.addListener(async (notificationId, buttonIndex) => {
  if (notificationId.startsWith("notify:")) {
    const contactId = notificationId.replace("notify:", "");
    
    try {
      const data = await chrome.storage.local.get(contactId);
      const contact = data[contactId];
      
      if (contact && buttonIndex === 0) {
        let url = "";
        if (contact.platform === 'linkedin') {
          url = `https://www.linkedin.com/in/${contact.username}/`;
        } else {
          url = `https://x.com/${contact.username}`;
        }
        
        await chrome.tabs.create({ url });
      }
    } catch (err) {
      console.error("Error clicking notification button:", err);
    }
  }
});
