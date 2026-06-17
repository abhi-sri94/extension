# Chrome Web Store Listing — CreatorCRM

> Last Updated: 2026-06-13

## Store Listing

**Extension Name** [REQUIRED]
CreatorCRM: Personal CRM for Creators (LinkedIn & X)

**Short Description** [REQUIRED]
A lightweight, contextual CRM for builders in public. Save contacts, add notes, and set follow-ups directly on LinkedIn and X.

**Detailed Description** [REQUIRED]
CreatorCRM is a lightweight, local-first personal CRM designed specifically for creators, indie hackers, and builders in public.

If you build in public, you meet hundreds of people on social media every week. It is incredibly easy to lose track of investors, potential partners, and key community members. CreatorCRM integrates directly with LinkedIn and X (Twitter) as a side panel. Save profiles with one click, write contextual relationship notes, tag contacts by category, and set follow-up alarms.

How to use it:
1. Click the CreatorCRM extension icon to open the glassmorphic side panel.
2. Browse LinkedIn or X/Twitter profiles. The side panel automatically detects the active user profile.
3. Categorize contacts, set relationship status, and add rich text notes.
4. Select a follow-up date and time to receive native browser reminder notifications.
5. Switch to the "My Network" tab to search, filter, and review all saved relationships.

Privacy & local-first: CreatorCRM stores all your valuable contact data locally on your device in your browser's local storage. None of your data, names, or notes are uploaded to any external server.

**Category** [REQUIRED]
Productivity

**Single Purpose** [REQUIRED]
Helps creators save profile contacts, write notes, and schedule follow-ups directly from LinkedIn and X.

**Primary Language** [REQUIRED]
English

---

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ⬜ Not created | |
| Screenshot 1 [REQUIRED] | 1280×800 or 640×400 | ⬜ Not created | |
| Screenshot 2 [RECOMMENDED] | 1280×800 or 640×400 | ⬜ Not created | |
| Screenshot 3 [RECOMMENDED] | 1280×800 or 640×400 | ⬜ Not created | |
| Small Promo Tile [RECOMMENDED] | 440×280 | ⬜ Not created | |

### Screenshot Notes
* **Screenshot 1**: Side panel in action alongside a LinkedIn profile, showing extracted details, category selection, and custom notes.
* **Screenshot 2**: Side panel in action alongside an X profile showing the platform-adapted card and follow-up alarm picker.
* **Screenshot 3**: The "My Network" tab displaying a list of saved contacts, filtering by "Founder" chip, and searching.

---

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `sidePanel` | permissions | Required to display the CRM user interface as a persistent side panel next to the browsing viewport. |
| `storage` | permissions | Required to save, edit, and read contact records and relationship history locally on the user's device. |
| `alarms` | permissions | Required to register background timers that trigger follow-up alerts at the scheduled time. |
| `notifications` | permissions | Required to trigger native desktop alerts for follow-up reminders when alarms fire. |
| `tabs` | permissions | Required to inspect the active tab's URL and title to check if the user is viewing a LinkedIn or X profile. |
| `*://*.linkedin.com/*` | host_permissions | Required to run the content script scraper to extract profile details from LinkedIn profiles. |
| `*://*.x.com/*` | host_permissions | Required to run the content script scraper to extract profile details from X profiles. |
| `*://*.twitter.com/*` | host_permissions | Required to run the content script scraper to extract profile details from Twitter profiles (fallback). |

---

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

*Note: All data collected is stored strictly inside Chrome local storage on the user's device. The developer does not receive or transmit any information.*

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

---

## Privacy Policy

**Privacy Policy URL** [RECOMMENDED]
https://yourusername.github.io/creator-crm/privacy

---

## Distribution

**Visibility**: Public
**Regions**: All regions
**Pricing**: Free

---

## Developer Info

**Publisher Name** [REQUIRED]
[Your Developer Name]

**Contact Email** [REQUIRED]
[Your Public Contact Email]

**Support URL / Email** [RECOMMENDED]
https://github.com/yourusername/creator-crm/issues

---

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 1.0.0 | 2026-06-13 | Initial release with profile scraping, storage, and alarm reminders. | Draft |
