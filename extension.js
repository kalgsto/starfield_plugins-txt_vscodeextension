const vscode = require('vscode');
const fs = require('fs');
const path = require('path');
const os = require('os');
const {
    classifyPluginLine,
    togglePluginLineText,
    analyzePluginsText
} = require('./lib/pluginsParser');

let statusBarItem;
let enabledDecorationType;
let disabledDecorationType;
let separatorDecorationType;
let commentDecorationType;
let updateTimeout = null;

function createDecorationTypes() {
    const config = vscode.workspace.getConfiguration('starfieldPlugins');
    const enabledColor = config.get('colors.enabledMod', '#4EC9B0');
    const disabledColor = config.get('colors.disabledMod', '#F44747');
    const separatorColor = config.get('colors.separator', '#DCDCAA');
    const commentColor = config.get('colors.comment', '#6A9955');

    if (enabledDecorationType) enabledDecorationType.dispose();
    if (disabledDecorationType) disabledDecorationType.dispose();
    if (separatorDecorationType) separatorDecorationType.dispose();
    if (commentDecorationType) commentDecorationType.dispose();

    enabledDecorationType = vscode.window.createTextEditorDecorationType({
        color: enabledColor,
        dark: { color: enabledColor },
        light: { color: '#0F7B6C' }
    });

    disabledDecorationType = vscode.window.createTextEditorDecorationType({
        color: disabledColor,
        dark: { color: disabledColor },
        light: { color: '#C62828' }
    });

    separatorDecorationType = vscode.window.createTextEditorDecorationType({
        color: separatorColor,
        fontWeight: 'bold',
        dark: { color: separatorColor },
        light: { color: '#8A6D00' }
    });

    commentDecorationType = vscode.window.createTextEditorDecorationType({
        color: commentColor,
        fontStyle: 'italic',
        dark: { color: commentColor },
        light: { color: '#2E7D32' }
    });
}

function updateDecorations(editor) {
    if (!editor || !editor.document || editor.document.languageId !== 'starfield-plugins') {
        return;
    }

    const config = vscode.workspace.getConfiguration('starfieldPlugins');
    const enabled = config.get('decorations.enabled', true);

    if (!enabled) {
        if (enabledDecorationType) editor.setDecorations(enabledDecorationType, []);
        if (disabledDecorationType) editor.setDecorations(disabledDecorationType, []);
        if (separatorDecorationType) editor.setDecorations(separatorDecorationType, []);
        if (commentDecorationType) editor.setDecorations(commentDecorationType, []);
        return;
    }

    if (!enabledDecorationType) {
        createDecorationTypes();
    }

    const doc = editor.document;
    const enabledRanges = [];
    const disabledRanges = [];
    const separatorRanges = [];
    const commentRanges = [];

    for (let i = 0; i < doc.lineCount; i++) {
        const line = doc.lineAt(i);
        const info = classifyPluginLine(line.text);
        if (info.kind === 'empty') continue;

        const lineRange = line.range;
        if (info.kind === 'comment') {
            commentRanges.push(lineRange);
        } else if (info.kind === 'separator') {
            separatorRanges.push(lineRange);
        } else if (info.kind === 'enabled') {
            enabledRanges.push(lineRange);
        } else if (info.kind === 'disabled') {
            disabledRanges.push(lineRange);
        }
    }

    editor.setDecorations(enabledDecorationType, enabledRanges);
    editor.setDecorations(disabledDecorationType, disabledRanges);
    editor.setDecorations(separatorDecorationType, separatorRanges);
    editor.setDecorations(commentDecorationType, commentRanges);
}

function triggerUpdateDecorations(editor) {
    if (!editor) return;
    if (updateTimeout) {
        clearTimeout(updateTimeout);
    }
    updateTimeout = setTimeout(() => {
        updateTimeout = null;
        updateDecorations(editor);
    }, 25);
}

function activate(context) {
    createDecorationTypes();

    statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    statusBarItem.command = 'starfield-plugins.showStats';
    statusBarItem.tooltip = 'Click to show Starfield plugins load order statistics';
    context.subscriptions.push(statusBarItem);

    function updateStatusBar(editor) {
        if (!editor || !editor.document || editor.document.languageId !== 'starfield-plugins') {
            statusBarItem.hide();
            return;
        }

        const text = editor.document.getText();
        const stats = analyzePluginsText(text);
        statusBarItem.text = `$(plug) ${stats.enabled} Active Plugin${stats.enabled === 1 ? '' : 's'}`;
        statusBarItem.show();
    }

    vscode.window.visibleTextEditors.forEach(ed => {
        updateStatusBar(ed);
        updateDecorations(ed);
    });

    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor(editor => {
            updateStatusBar(editor);
            updateDecorations(editor);
        }),
        vscode.window.onDidChangeVisibleTextEditors(editors => {
            editors.forEach(updateDecorations);
            updateStatusBar(vscode.window.activeTextEditor);
        }),
        vscode.workspace.onDidChangeTextDocument(e => {
            if (vscode.window.activeTextEditor && e.document === vscode.window.activeTextEditor.document) {
                updateStatusBar(vscode.window.activeTextEditor);
                triggerUpdateDecorations(vscode.window.activeTextEditor);
            }
        }),
        vscode.workspace.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration('starfieldPlugins')) {
                createDecorationTypes();
                vscode.window.visibleTextEditors.forEach(updateDecorations);
            }
        })
    );

    if (vscode.window.activeTextEditor) {
        updateStatusBar(vscode.window.activeTextEditor);
        updateDecorations(vscode.window.activeTextEditor);
    }

    const openCommand = vscode.commands.registerCommand('starfield-plugins.openPluginsTxt', async () => {
        const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
        const appData = process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming');

        const candidatePaths = [
            path.join(localAppData, 'Starfield', 'Plugins.txt'),
            path.join(localAppData, 'Starfield', 'plugins.txt'),
            path.join(appData, '..', 'Local', 'Starfield', 'Plugins.txt'),
            path.join(appData, '..', 'Local', 'Starfield', 'plugins.txt'),
            path.join(os.homedir(), 'Documents', 'My Games', 'Starfield', 'Plugins.txt'),
            path.join(os.homedir(), 'Documents', 'My Games', 'Starfield', 'plugins.txt')
        ];

        let foundPath = null;
        for (const p of candidatePaths) {
            if (fs.existsSync(p)) {
                foundPath = p;
                break;
            }
        }

        if (foundPath) {
            const doc = await vscode.workspace.openTextDocument(foundPath);
            await vscode.window.showTextDocument(doc);
            vscode.window.showInformationMessage(`Opened Starfield plugins: ${foundPath}`);
        } else {
            const expectedPath = path.join(localAppData, 'Starfield', 'Plugins.txt');
            const choice = await vscode.window.showWarningMessage(
                `plugins.txt not found at expected location:\n${expectedPath}`,
                'Create New File',
                'Browse...'
            );

            if (choice === 'Create New File') {
                const dir = path.dirname(expectedPath);
                if (!fs.existsSync(dir)) {
                    fs.mkdirSync(dir, { recursive: true });
                }
                fs.writeFileSync(expectedPath, '# This file is used by Starfield to keep track of your downloaded content.\n# Please do not modify this file.\n', 'utf8');
                const doc = await vscode.workspace.openTextDocument(expectedPath);
                await vscode.window.showTextDocument(doc);
            } else if (choice === 'Browse...') {
                const uri = await vscode.window.showOpenDialog({
                    canSelectFiles: true,
                    canSelectFolders: false,
                    canSelectMany: false,
                    filters: { 'Plugin List': ['txt'] },
                    title: 'Select Starfield plugins.txt'
                });
                if (uri && uri.length > 0) {
                    const doc = await vscode.workspace.openTextDocument(uri[0]);
                    await vscode.window.showTextDocument(doc);
                }
            }
        }
    });
    context.subscriptions.push(openCommand);

    const toggleCommand = vscode.commands.registerCommand('starfield-plugins.togglePlugin', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor || editor.document.languageId !== 'starfield-plugins') {
            return;
        }

        const document = editor.document;
        const selections = editor.selections;

        await editor.edit(editBuilder => {
            const touchedLines = new Set();

            for (const selection of selections) {
                const startLine = selection.start.line;
                const endLine = selection.end.line;

                for (let i = startLine; i <= endLine; i++) {
                    if (touchedLines.has(i)) continue;
                    touchedLines.add(i);

                    const line = document.lineAt(i);
                    const newText = togglePluginLineText(line.text);
                    if (newText !== null && newText !== line.text) {
                        editBuilder.replace(line.range, newText);
                    }
                }
            }
        });

        updateStatusBar(editor);
        updateDecorations(editor);
    });
    context.subscriptions.push(toggleCommand);

    const statsCommand = vscode.commands.registerCommand('starfield-plugins.showStats', () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor || editor.document.languageId !== 'starfield-plugins') {
            vscode.window.showInformationMessage('Please open a plugins.txt file to view load order statistics.');
            return;
        }

        const text = editor.document.getText();
        const stats = analyzePluginsText(text);

        const msg = `Starfield Load Order Statistics:\n` +
            `• ${stats.enabled} Active (Enabled) Plugins (${stats.enabledEsm} ESM, ${stats.enabledEsl} ESL, ${stats.enabledEsp} ESP)\n` +
            `• ${stats.disabled} Inactive (Disabled) Plugins\n` +
            `• ${stats.separators} Category Separators\n` +
            `• ${stats.comments} Comment Lines\n` +
            `• ${stats.totalPlugins} Total Mod Plugins`;

        vscode.window.showInformationMessage(msg, { modal: true });
    });
    context.subscriptions.push(statsCommand);

    const refreshCommand = vscode.commands.registerCommand('starfield-plugins.refreshDecorations', () => {
        createDecorationTypes();
        vscode.window.visibleTextEditors.forEach(ed => {
            updateStatusBar(ed);
            updateDecorations(ed);
        });
        vscode.window.showInformationMessage('Starfield plugin highlighting refreshed.');
    });
    context.subscriptions.push(refreshCommand);
}

function deactivate() {
    if (updateTimeout) {
        clearTimeout(updateTimeout);
        updateTimeout = null;
    }
    if (statusBarItem) {
        statusBarItem.dispose();
    }
    if (enabledDecorationType) enabledDecorationType.dispose();
    if (disabledDecorationType) disabledDecorationType.dispose();
    if (separatorDecorationType) separatorDecorationType.dispose();
    if (commentDecorationType) commentDecorationType.dispose();
}

module.exports = {
    activate,
    deactivate
};
