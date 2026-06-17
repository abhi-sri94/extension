// CreatorCRM - Content Script Profile Scraper
let lastUrl = "";
let lastScrapedData = null;

// Helper: Scrapes LinkedIn/X profile data
function scrapeProfile() {
  const url = window.location.href;
  const path = window.location.pathname;

  if (url.includes("linkedin.com/in/")) {
    const parts = path.split("/in/");
    if (parts.length > 1) {
      const username = parts[1].split("/")[0];
      
      // Target only the main profile column, avoiding right-rail sidebars and top nav
      const mainContainer = document.querySelector(".scaffold-layout__main") || 
                            document.querySelector("main") || 
                            document;
      
      // Selectors for Name (scoped to main container)
      const nameEl = mainContainer.querySelector("h1.text-heading-xlarge") || 
                     mainContainer.querySelector(".pv-text-details__left-panel h1") ||
                     mainContainer.querySelector(".pv-top-card-layout__title") ||
                     mainContainer.querySelector("h1");
                     
      // Selectors for Bio (Headline)
      const bioEl = mainContainer.querySelector(".text-body-medium.break-words") || 
                    mainContainer.querySelector(".pv-text-details__left-panel-item") ||
                    mainContainer.querySelector(".pv-top-card-layout__headline") ||
                    mainContainer.querySelector(".text-body-medium") ||
                    mainContainer.querySelector("[class*='headline']");
                    
      // Selectors for Avatar Image
      const avatarEl = mainContainer.querySelector(".pv-top-card-profile-picture__image") ||
                       mainContainer.querySelector("img.pv-top-card-profile-picture__image") ||
                       mainContainer.querySelector("img[alt*='profile photo']") ||
                       mainContainer.querySelector("img[alt*='Profile photo']") ||
                       mainContainer.querySelector(".pv-top-card-profile-picture img") ||
                       mainContainer.querySelector("img[src*='profile-displayphoto']");

      // Extract Name fallback from Document Title (e.g. "Yash Kumar | LinkedIn")
      let name = nameEl ? nameEl.innerText.trim() : "";
      if (!name && document.title && document.title.includes("|")) {
        const titleParts = document.title.split("|");
        if (titleParts[0] && !titleParts[0].includes("LinkedIn")) {
          name = titleParts[0].trim();
        }
      }

      return {
        platform: "linkedin",
        username,
        name: name,
        bio: bioEl ? bioEl.innerText.trim() : "",
        avatarUrl: avatarEl ? avatarEl.src : ""
      };
    }
  } else if (url.includes("x.com/") || url.includes("twitter.com/")) {
    const excluded = ["home", "explore", "notifications", "messages", "search", "bookmarks", "lists", "settings", "tos", "privacy", "i", "settings"];
    const segments = path.split("/").filter(s => s.length > 0);
    
    if (segments.length === 1 && !excluded.includes(segments[0].toLowerCase())) {
      const username = segments[0];
      
      // Target only the primary column, avoiding sidebar items like "Who to follow"
      const mainContainer = document.querySelector('[data-testid="primaryColumn"]') || 
                            document.querySelector("main") || 
                            document;
      
      // Selectors for Name
      const nameEl = mainContainer.querySelector('[data-testid="UserName"]') ? 
                     mainContainer.querySelector('[data-testid="UserName"]').querySelector('span') : null ||
                     mainContainer.querySelector("h2 span") ||
                     mainContainer.querySelector("h2");
                     
      // Selectors for Bio
      const bioEl = mainContainer.querySelector('[data-testid="UserDescription"]') ||
                    mainContainer.querySelector('[data-testid="UserDescription"] span');
                    
      // Selectors for Avatar
      const avatarEl = mainContainer.querySelector('a[href*="/photo"] img') || 
                       mainContainer.querySelector('[data-testid="UserAvatar-Container"] img') ||
                       mainContainer.querySelector("img[src*='profile_images']");

      // Extract Name fallback from Document Title (e.g. "Abhishek Srivastava (@handle) / X")
      let name = nameEl ? nameEl.innerText.trim() : "";
      if (!name && document.title) {
        if (document.title.includes("(")) {
          name = document.title.split("(")[0].trim();
        } else if (document.title.includes("/")) {
          name = document.title.split("/")[0].trim();
        }
      }

      return {
        platform: "x",
        username,
        name: name || username,
        bio: bioEl ? bioEl.innerText.trim() : "",
        avatarUrl: avatarEl ? avatarEl.src : ""
      };
    }
  }
  return null;
}

// Check if page details have updated
function checkAndNotify() {
  const profileData = scrapeProfile();
  
  if (!profileData) {
    if (lastScrapedData !== null) {
      lastScrapedData = null;
      chrome.runtime.sendMessage({ action: "profileCleared" }).catch(() => {});
    }
    return;
  }

  // Determine if profile changed or got more data (like a newly loaded name/avatar)
  const isChanged = !lastScrapedData || 
                    lastScrapedData.username !== profileData.username ||
                    (profileData.name && !lastScrapedData.name) ||
                    (profileData.bio && !lastScrapedData.bio) ||
                    (profileData.avatarUrl && lastScrapedData.avatarUrl !== profileData.avatarUrl);

  if (isChanged) {
    lastScrapedData = profileData;
    chrome.runtime.sendMessage({
      action: "profileChanged",
      data: profileData
    }).catch(() => {}); // Catch errors when panel is closed
  }
}

// Periodically check for URL and DOM updates (required for SPAs like LinkedIn & X)
setInterval(() => {
  const currentUrl = window.location.href;
  if (currentUrl !== lastUrl) {
    lastUrl = currentUrl;
    // Delay slightly to allow the DOM to render on new page loads
    setTimeout(checkAndNotify, 1000);
  } else {
    checkAndNotify();
  }
}, 1500);

// Listen for direct queries from the side panel when it is opened
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "getProfileData") {
    const data = scrapeProfile();
    sendResponse({ data });
  }
  return true;
});
