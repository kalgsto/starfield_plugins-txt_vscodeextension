const path = require('path');

/**
 * Classify a single line from a Starfield Plugins.txt / LoadOrder.txt file.
 *
 * @param {string} rawLine
 * @returns {{ kind: 'empty' | 'comment' | 'separator' | 'enabled' | 'disabled', pluginName?: string, ext?: string }}
 */
function classifyPluginLine(rawLine) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
        return { kind: 'empty' };
    }

    if (trimmed.startsWith('#') || trimmed.startsWith(';')) {
        return { kind: 'comment' };
    }

    const hasAsterisk = trimmed.startsWith('*');
    const pluginName = (hasAsterisk ? trimmed.slice(1) : trimmed).trim();

    if (!pluginName || /^[^A-Za-z0-9]/.test(pluginName)) {
        return { kind: 'separator', pluginName };
    }

    const ext = path.extname(pluginName).toLowerCase();
    return {
        kind: hasAsterisk ? 'enabled' : 'disabled',
        pluginName,
        ext
    };
}

/**
 * Toggle the enabled (*) state of a single plugin line while preserving leading whitespace.
 * Returns null for empty lines, comments, and category separators.
 *
 * @param {string} rawLine
 * @returns {string | null}
 */
function togglePluginLineText(rawLine) {
    const classified = classifyPluginLine(rawLine);
    if (classified.kind !== 'enabled' && classified.kind !== 'disabled') {
        return null;
    }

    const leadingSpaces = rawLine.match(/^\s*/)[0];
    const remainder = rawLine.slice(leadingSpaces.length);

    if (classified.kind === 'enabled') {
        return leadingSpaces + remainder.slice(1);
    }

    return leadingSpaces + '*' + remainder;
}

/**
 * Analyze full Plugins.txt content and return load order counts and active extension breakdown.
 *
 * @param {string} text
 */
function analyzePluginsText(text) {
    const lines = text.split(/\r?\n/);
    let enabled = 0;
    let disabled = 0;
    let separators = 0;
    let comments = 0;
    let enabledEsm = 0;
    let enabledEsl = 0;
    let enabledEsp = 0;

    for (const rawLine of lines) {
        const info = classifyPluginLine(rawLine);
        if (info.kind === 'comment') {
            comments++;
        } else if (info.kind === 'separator') {
            separators++;
        } else if (info.kind === 'enabled') {
            enabled++;
            if (info.ext === '.esm') {
                enabledEsm++;
            } else if (info.ext === '.esl') {
                enabledEsl++;
            } else if (info.ext === '.esp') {
                enabledEsp++;
            }
        } else if (info.kind === 'disabled') {
            disabled++;
        }
    }

    return {
        enabled,
        disabled,
        separators,
        comments,
        totalPlugins: enabled + disabled,
        enabledEsm,
        enabledEsl,
        enabledEsp
    };
}

module.exports = {
    classifyPluginLine,
    togglePluginLineText,
    analyzePluginsText
};
