const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {
    classifyPluginLine,
    togglePluginLineText,
    analyzePluginsText
} = require('../lib/pluginsParser');

test('classifies enabled and disabled organizer separator lines as separator', () => {
    const separators = [
        '*_____-added-quests-_____.esm',
        '_____-added-quests-_____.esm',
        '*---weapons---.esp',
        '*=====-end-=====.esm',
        '  *  -=-=-category-=-=-\t',
        '*'
    ];

    for (const line of separators) {
        const result = classifyPluginLine(line);
        assert.equal(result.kind, 'separator', `Expected separator for: ${line}`);
        assert.equal(togglePluginLineText(line), null, `Expected null toggle for: ${line}`);
    }
});

test('classifies and toggles enabled, disabled, comment, and empty lines accurately', () => {
    assert.deepEqual(classifyPluginLine(''), { kind: 'empty' });
    assert.deepEqual(classifyPluginLine('   \t  '), { kind: 'empty' });
    assert.deepEqual(classifyPluginLine('# Starfield plugins'), { kind: 'comment' });
    assert.deepEqual(classifyPluginLine('  ; INI style comment'), { kind: 'comment' });

    assert.deepEqual(classifyPluginLine('*Starfield.esm'), {
        kind: 'enabled',
        pluginName: 'Starfield.esm',
        ext: '.esm'
    });
    assert.deepEqual(classifyPluginLine('*Mod.esl'), {
        kind: 'enabled',
        pluginName: 'Mod.esl',
        ext: '.esl'
    });
    assert.deepEqual(classifyPluginLine('*Patch.esp'), {
        kind: 'enabled',
        pluginName: 'Patch.esp',
        ext: '.esp'
    });
    assert.deepEqual(classifyPluginLine('DisabledMod.esm'), {
        kind: 'disabled',
        pluginName: 'DisabledMod.esm',
        ext: '.esm'
    });

    assert.equal(togglePluginLineText('*Starfield.esm'), 'Starfield.esm');
    assert.equal(togglePluginLineText('  *Starfield.esm'), '  Starfield.esm');
    assert.equal(togglePluginLineText('DisabledMod.esm'), '*DisabledMod.esm');
    assert.equal(togglePluginLineText('  DisabledMod.esm'), '  *DisabledMod.esm');
    assert.equal(togglePluginLineText('# comment'), null);
    assert.equal(togglePluginLineText('; comment'), null);
    assert.equal(togglePluginLineText('   '), null);
});

test('analyzePluginsText counts active types and excludes separators from plugin totals', () => {
    const sample = [
        '# This file is used by Starfield',
        '; Secondary comment',
        '',
        '*_____-added-quests-_____.esm',
        '_____-core-_____.esm',
        '*Starfield.esm',
        '*Mod.esl',
        '*Patch.esp',
        '*Another.ESM',
        'DisabledMod.esm',
        'DisabledPatch.esp'
    ].join('\n');

    const stats = analyzePluginsText(sample);
    assert.deepEqual(stats, {
        enabled: 4,
        disabled: 2,
        separators: 2,
        comments: 2,
        totalPlugins: 6,
        enabledEsm: 2,
        enabledEsl: 1,
        enabledEsp: 1
    });
});

test('TextMate grammar parses cleanly, omits raw.githubusercontent.com, and orders separators before enabled mods', () => {
    const grammarPath = path.join(__dirname, '..', 'syntaxes', 'starfield-plugins.tmLanguage.json');
    const raw = fs.readFileSync(grammarPath, 'utf8');
    assert.equal(raw.includes('raw.githubusercontent.com'), false);

    const grammar = JSON.parse(raw);
    assert.equal(grammar.scopeName, 'source.starfield-plugins');
    assert.equal(grammar.patterns.length, 4);

    const commentRe = new RegExp(grammar.patterns[0].match);
    const separatorRe = new RegExp(grammar.patterns[1].match);
    const enabledRe = new RegExp(grammar.patterns[2].match);
    const disabledRe = new RegExp(grammar.patterns[3].match);

    assert.equal(commentRe.test('# hello'), true);
    assert.equal(commentRe.test('; hello'), true);

    assert.equal(separatorRe.test('*_____-added-quests-_____.esm'), true);
    assert.equal(separatorRe.test('_____-added-quests-_____.esm'), true);
    assert.equal(separatorRe.test('*---weapons---.esp'), true);
    assert.equal(separatorRe.test('*Starfield.esm'), false);
    assert.equal(separatorRe.test('DisabledMod.esm'), false);

    assert.equal(enabledRe.test('*Starfield.esm'), true);
    assert.equal(enabledRe.test('*_____-added-quests-_____.esm'), false);
    assert.equal(disabledRe.test('DisabledMod.esm'), true);
});
