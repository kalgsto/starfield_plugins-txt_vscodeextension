# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [v1.2.1] - 2026-11-30

### Added
- Extracted pure parser module (`lib/pluginsParser.js`) and Node unit test suite (`test/pluginsParser.test.js`).
- Added active `.esm` / `.esl` / `.esp` counts to the Load Order Statistics dialog.
- Added `.gitattributes`, `.gitignore`, and `.vscodeignore` for clean source tracking and VSIX packaging.

### Fixed
- Fixed Vortex/MO2 `*`-prefixed organizer separator lines (e.g., `*_____-added-quests-_____.esm`) being misclassified as enabled plugins, counted in totals, or toggled by `Alt+X`.
- Ordered TextMate grammar patterns so `*`-prefixed separators match before enabled plugins and removed the external `raw.githubusercontent.com` `$schema` reference.
- Cleared pending decoration debounce timeout on extension `deactivate()` and refreshed the status bar on `onDidChangeVisibleTextEditors`.
- Corrected repository metadata URLs in `package.json` and release links in `README.md`.

## [v1.2.0] - 2026-10-17

### Added
- Added universal real-time editor decoration engine for consistent colors across all VS Code themes.
- Added configurable color and toggle settings under `starfieldPlugins.*`.
- Added `Starfield: Refresh Plugin Highlighting` command.

### Fixed
- Fixed theme token fallback inversion where enabled mods rendered red and disabled mods appeared uncolored in Default Dark Modern.

## [v1.0.1] - 2026-10-15

### Fixed
- Fixed category separator lines starting with underscores being counted as disabled plugins in the status bar and statistics popup.
- Prevented `Alt+X` from toggling underscore-prefixed separator headers.

## [v1.0.0] - 2026-10-15

### Added
- Initial release with `plugins.txt` / `loadorder.txt` syntax highlighting, `Open plugins.txt` command, `Alt+X` toggle, and live load order statistics.
