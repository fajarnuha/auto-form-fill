let currentHostname = '';
let currentInputs = [];
let savedPresets = {};

// When popup loads, get the active tab
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const activeTab = tabs[0];
  if (!activeTab || !activeTab.url) {
    document.getElementById('inputs-container').innerHTML = '<p class="no-inputs">Not on a valid webpage.</p>';
    return;
  }

  try {
    const urlObj = new URL(activeTab.url);
    currentHostname = urlObj.hostname;
    
    // Ignore restricted URLs
    if (urlObj.protocol === 'chrome:' || urlObj.protocol === 'edge:' || urlObj.protocol === 'about:') {
      document.getElementById('inputs-container').innerHTML = '<p class="no-inputs">Cannot run on this page.</p>';
      return;
    }
  } catch(e) {
    document.getElementById('inputs-container').innerHTML = '<p class="no-inputs">Invalid URL.</p>';
    return;
  }

  // Load presets for this hostname
  chrome.storage.local.get(['presets'], (data) => {
    const allPresets = data.presets || {};
    savedPresets = allPresets[currentHostname] || {};

    // Inject content script if not already, then ask for forms
    chrome.scripting.executeScript({
      target: { tabId: activeTab.id },
      files: ['content.js']
    }, () => {
      if (chrome.runtime.lastError) {
        document.getElementById('inputs-container').innerHTML = '<p class="no-inputs">Cannot read forms on this page.</p>';
        return;
      }
      chrome.tabs.sendMessage(activeTab.id, { action: 'getForms' }, (response) => {
        if (chrome.runtime.lastError) {
          document.getElementById('inputs-container').innerHTML = '<p class="no-inputs">Cannot communicate with page. Try reloading.</p>';
        } else if (response && response.inputs) {
          currentInputs = response.inputs;
          renderInputs();
        }
      });
    });
  });
});

function renderInputs() {
  const container = document.getElementById('inputs-container');
  container.innerHTML = '';
  
  // Filter out inputs that don't have name or id
  const validInputs = currentInputs.filter(input => input.name || input.id);
  
  if (validInputs.length === 0) {
    container.innerHTML = '<p class="no-inputs">No fillable inputs found on this page.</p>';
    return;
  }

  validInputs.forEach(input => {
    const key = input.name || input.id;
    const isIgnored = savedPresets[key] === null;
    let value = '';
    if (savedPresets[key] !== undefined && savedPresets[key] !== null) {
        value = savedPresets[key];
    } else if (input.value) { // Use current page value as starting point if no preset
        value = input.value;
        savedPresets[key] = value;
    }

    const row = document.createElement('div');
    row.className = `input-row ${isIgnored ? 'ignored' : ''}`;
    
    const header = document.createElement('div');
    header.className = 'input-header';
    const labelContainer = document.createElement('div');
    labelContainer.className = 'input-label';
    labelContainer.innerText = input.label || key;
    const subLabel = document.createElement('span');
    subLabel.className = 'input-sublabel';
    subLabel.innerText = `Type: ${input.type} | Key: ${key}`;
    labelContainer.appendChild(subLabel);

    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-btn';
    removeBtn.innerText = isIgnored ? 'Unignore' : 'Ignore';
    removeBtn.onclick = () => {
      if (isIgnored) {
        savedPresets[key] = '';
      } else {
        savedPresets[key] = null; 
      }
      renderInputs();
    };

    header.appendChild(labelContainer);
    header.appendChild(removeBtn);

    const inputField = document.createElement('input');
    inputField.className = 'input-field';
    inputField.type = 'text';
    inputField.value = isIgnored ? '' : value;
    inputField.disabled = isIgnored;
    inputField.placeholder = isIgnored ? 'Ignored' : 'Preset value...';
    inputField.oninput = (e) => {
      if (!isIgnored) {
        savedPresets[key] = e.target.value;
      }
    };

    row.appendChild(header);
    row.appendChild(inputField);
    container.appendChild(row);
  });
}

document.getElementById('save-fill-btn').addEventListener('click', () => {
  chrome.storage.local.get(['presets'], (data) => {
    const allPresets = data.presets || {};
    // Clean up empty strings before saving, to treat them as skipped if not ignored explicitly?
    // Actually the user wants "starting empty, the user can enter the value, user can remove to ignore it".
    allPresets[currentHostname] = savedPresets;
    
    chrome.storage.local.set({ presets: allPresets }, () => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'fillForm', preset: savedPresets });
        window.close();
      });
    });
  });
});

document.getElementById('clear-all-btn').addEventListener('click', () => {
  if (confirm('Clear all presets for this domain?')) {
    savedPresets = {};
    renderInputs();
  }
});
