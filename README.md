# Form Autofill Preset Extension

This Chrome Extension finds forms on the current webpage and allows you to save preset values for automatically filling them later.

## How to Install (Developer Mode)

1. Open Google Chrome.
2. Go to `chrome://extensions/` in your address bar.
3. Toggle the **Developer mode** switch in the top right corner.
4. Click the **Load unpacked** button.
5. Select the `auto-form-fill` directory (the folder containing `manifest.json`).
6. The extension is now installed.

## How to Use

### Creating a Preset
1. Navigate to a webpage that contains a form you want to fill automatically.
2. Click the extension's icon in the Chrome toolbar.
3. The popup will display a list of all detected text inputs, textareas, and dropdown menus on the page.
4. Type the values you want to save into the fields.
5. If you do not want to autofill a specific field, leave its value empty or click the "Ignore" button next to it.
6. Click the **"Save & Fill"** button. The preset will be saved for the current domain.

### Autofilling a Form
Once a preset is saved for a specific domain, you can autofill the form in two ways:

1. **Using the Popup:** Click the extension icon and click **"Save & Fill"** again. Since the preset is already loaded, it will immediately populate the form.
2. **Using the Keyboard Shortcut:** Ensure you are on the page containing the form and press:
   - Windows/Linux: `Ctrl+Shift+F`
   - Mac: `Command+Shift+F`
   - *(Note: If this shortcut doesn't work, ensure it's not conflicting with another extension or change it at `chrome://extensions/shortcuts`)*

## Features
- **Form Detection**: Automatically detects user-inputted fields while ignoring hidden fields, submit buttons, and reset buttons.
- **Domain Scope**: Presets are saved per hostname (e.g., all pages under `example.com` use the same preset map).
- **Shortcut Trigger**: Instantly fill forms without interrupting your workflow.
