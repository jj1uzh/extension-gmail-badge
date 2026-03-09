function setBadge(text, backgroundColor) {
  chrome.action.setBadgeText({ text });
  chrome.action.setBadgeBackgroundColor({ color: backgroundColor || '#000000' });
}

function updateBadgeText(title) {
  const match = title.match(/\((\d+)\) - /);
  try {
    if (match && match[1]) {
      const unreadCount = match[1];
      setBadge(unreadCount, "#D85140");
    } else {
      setBadge("");
    }
  } catch (e) {
    setBadge("!", "#f33");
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
    chrome.action.setBadgeText({ text: "" });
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
    setBadge("!", "#f33");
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
