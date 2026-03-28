chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getForms') {
    const inputs = getVisibleInputs();
    sendResponse({ inputs: inputs });
    return true; 
  } else if (request.action === 'fillForm') {
    fillFormFields(request.preset);
    sendResponse({ success: true });
    return true;
  }
});

function getVisibleInputs() {
  const elements = Array.from(document.querySelectorAll('input, textarea, select'));
  
  const fillableTypes = ['text', 'password', 'email', 'number', 'tel', 'url', 'search', 'date', 'month', 'week', 'time', 'datetime-local'];
  
  return elements.filter(el => {
    if (el.tagName.toLowerCase() === 'input') {
      const type = el.type.toLowerCase();
      // Only include specific fillable types
      if (!fillableTypes.includes(type) && type !== '') return false;
    }
    // Basic visibility check
    if (el.offsetWidth === 0 || el.offsetHeight === 0) return false;
    return true;
  }).map(el => {
    let labelText = '';
    if (el.labels && el.labels.length > 0) {
      labelText = el.labels[0].innerText.trim();
    } else {
      labelText = el.placeholder || el.name || el.id || 'Unknown Field';
    }

    return {
      id: el.id,
      name: el.name,
      type: el.type,
      label: labelText,
      value: el.value || ''
    };
  });
}

function fillFormFields(preset) {
  if (!preset) return;

  const elements = Array.from(document.querySelectorAll('input, textarea, select'));
  elements.forEach(el => {
    const key = el.name || el.id;
    // Check if preset has an entry for this key and it's not null (ignored) or empty
    if (key && preset[key] !== undefined && preset[key] !== null && preset[key] !== '') {
      el.value = preset[key];
      
      // Dispatch events to trigger JS frameworks (React, Vue, etc.)
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
}
