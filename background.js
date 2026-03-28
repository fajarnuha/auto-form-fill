chrome.commands.onCommand.addListener((command) => {
  if (command === "autofill-forms") {
    // Get the active tab
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      const activeTab = tabs[0];
      if (!activeTab || !activeTab.url) return;

      try {
        const urlObj = new URL(activeTab.url);
        if (urlObj.protocol === 'chrome:' || urlObj.protocol === 'edge:' || urlObj.protocol === 'about:') {
            return;
        }
        const hostname = urlObj.hostname;

        // Fetch presets
        chrome.storage.local.get(['presets'], (data) => {
          const allPresets = data.presets || {};
          const preset = allPresets[hostname];

          if (preset) {
            // Inject content.js if not already there, then send message
            chrome.scripting.executeScript({
              target: {tabId: activeTab.id},
              files: ['content.js']
            }, () => {
              if (!chrome.runtime.lastError) {
                chrome.tabs.sendMessage(activeTab.id, {
                  action: 'fillForm',
                  preset: preset
                });
              }
            });
          }
        });
      } catch(e) {
        console.error("Invalid URL", e);
      }
    });
  }
});
