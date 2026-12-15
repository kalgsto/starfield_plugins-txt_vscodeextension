# Starfield Plugins Highlighter for VS Code

[![Visual Studio Code](https://img.shields.io/badge/VS%20Code-Extension-007ACC?logo=visualstudiocode)](https://code.visualstudio.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/version-1.2.1-blue.svg)](https://github.com/RealFearTheReaper/starfield_plugins-txt_vscodeextension/releases)

A high-visibility syntax highlighter and load-order helper for Starfield's `plugins.txt` file in VS Code. Built for modders and players managing `%LOCALAPPDATA%\Starfield\plugins.txt` (or `%APPDATA%\Local\Starfield\Plugins.txt`).

<img width="1161" height="437" alt="Starfield Plugins Highlighter in VS Code showing teal active mods, red disabled mods, bold gold dividers, and green comments" src="https://github.com/user-attachments/assets/dcdbd8fa-c84c-4cb8-8985-66c92dec1b7e" />

## Visual Color-Coding

Tell at a glance which plugins are active, which are disabled, and where your load-order sections begin:

| Element | Example | Default Color | Description |
| :--- | :--- | :--- | :--- |
| **Enabled Mod** | `*sfbgs019.esm` | **Teal / Cyan (`#4EC9B0`)** | Active plugin loaded into Starfield |
| **Disabled Mod** | `Reaper_Action_Hub.esm` | **Red (`#F44747`)** | Inactive / disabled plugin without leading asterisk |
| **Section Dividers** | `_____-added-quests-_____.esm` / `*_____-added-quests-_____.esm` | **Bold Gold (`#DCDCAA`)** | Category headers and organizer dummy ESMs (enabled or disabled) |
| **Comments** | `# Please do not modify this file.` | **Italic Green (`#6A9955`)** | Comment and note lines |

Colors work across every VS Code theme through the real-time decoration engine. Customize them anytime in **Settings** (`Ctrl+,` -> `Starfield Plugins`):

- `starfieldPlugins.decorations.enabled` (Default: `true`)
- `starfieldPlugins.colors.enabledMod` (Default: `#4EC9B0`)
- `starfieldPlugins.colors.disabledMod` (Default: `#F44747`)
- `starfieldPlugins.colors.separator` (Default: `#DCDCAA`)
- `starfieldPlugins.colors.comment` (Default: `#6A9955`)

## Features & Productivity Commands

### 1. One-Click File Opener

- Press `Ctrl + Shift + P`.
- Select **`Starfield: Open plugins.txt (%LOCALAPPDATA%\Starfield)`**.
- Opens your active `plugins.txt` directly in VS Code.

### 2. Fast Mod State Toggle (`Alt + X`)

Enable or disable plugins without manually typing or deleting asterisks:

- Place your cursor on any plugin line (or highlight multiple lines).
- Press **`Alt + X`** (or right-click and choose **Starfield: Toggle Plugin Active State**).
- Toggles cleanly between `*Mod.esm` (Active Teal) and `Mod.esm` (Inactive Red).
- Skips comment lines and section dividers automatically, including `*`-prefixed organizer dummy separators.

### 3. Real-Time Status Bar & Load-Order Stats

- Shows a live active plugin counter at the bottom of VS Code whenever `plugins.txt` is open.
- Click the counter or run **`Starfield: Show Load Order Statistics`** for a full breakdown:
  - Active (Enabled) Plugins with `.esm` / `.esl` / `.esp` counts
  - Inactive (Disabled) Plugins
  - Category Separators
  - Comment Lines
  - Total Load Order Plugins

### 4. Manual Highlighting Refresh

Run **`Starfield: Refresh Plugin Highlighting`** from the Command Palette to reload custom color settings across open editors.

## Keyboard Shortcuts

| Shortcut | Command | When |
| :--- | :--- | :--- |
| `Alt + X` | Toggle Plugin Active State (`*` on/off) | While editing `plugins.txt` |
| `Ctrl + /` | Toggle Comment (`#`) | While editing `plugins.txt` |

## Installation

### Method 1: Install via VS Code VSIX (Recommended)

1. Download **`starfield-plugins-1.2.1.vsix`** from the [Releases](https://github.com/RealFearTheReaper/starfield_plugins-txt_vscodeextension/releases) page.
2. In VS Code, press `Ctrl + Shift + P`.
3. Select **`Extensions: Install from VSIX...`**.
4. Choose the downloaded `.vsix` file.

### Method 2: Manual Install

Copy the extension folder into your VS Code extensions directory:

```text
%USERPROFILE%\.vscode\extensions\fearthereaper.starfield-plugins-1.2.1
```

## License

Licensed under the [MIT License](LICENSE). Created by **FearTheReaper** (@RealFearTheReaper).
