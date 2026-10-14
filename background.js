const ICONS_RED = { 16: "icons/16-red.png", 48: "icons/48-red.png", 128: "icons/128-red.png" };
const ICONS_BLACK = { 16: "icons/16-black.png", 48: "icons/48-black.png", 128: "icons/128-black.png" };

function setBadge(text, backgroundColor, hasUnread) {
  chrome.action.setBadgeText({ text });
  chrome.action.setBadgeBackgroundColor({ color: backgroundColor || '#000000' });
  chrome.action.setIcon({ path: hasUnread ? ICONS_RED : ICONS_BLACK });
}

function updateBadgeText(title) {
  const match = title.match(/\((\d+)\) - /);
  try {
    if (match && match[1]) {
      const unreadCount = match[1];
      setBadge(unreadCount, "#D85140", true);
    } else {
      setBadge("", null, false);
    }
  } catch (e) {
    setBadge("!", "#f33", false);
    throw e;
  }
}

async function initBadgeFromExistingTabs() {
  const tabs = await chrome.tabs.query({ url: "*://mail.google.com/*" });
  if (tabs.length > 0) {
    const targetTab = tabs[0];
    if (targetTab.title) {
      updateBadgeText(targetTab.title);
    }
  } else {
    setBadge("?", null, false);
  }
}

chrome.runtime.onInstalled.addListener(() => {
  initBadgeFromExistingTabs();
});

chrome.runtime.onStartup.addListener(() => {
  initBadgeFromExistingTabs();
});

chrome.tabs.onUpdated.addListener((_tabId, changeInfo, tab) => {
  try {
    if (changeInfo.title && tab.url && tab.url.includes("mail.google.com")) {
      updateBadgeText(changeInfo.title);
    }
  } catch (e) {
    setBadge("!", "#f33", false);
    throw e;
  }
});

chrome.action.onClicked.addListener(async (_tab) => {
  const tabs = await chrome.tabs.query({ url: "*://mail.google.com/*" });
  if (tabs.length > 0) {
    const targetTab = tabs[0];
    await chrome.windows.update(targetTab.windowId, { focused: true });
    await chrome.tabs.update(targetTab.id, { active: true });
  } else {
    await chrome.tabs.create({ url: "https://mail.google.com/" });
  }
});
