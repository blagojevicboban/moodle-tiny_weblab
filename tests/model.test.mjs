// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Tests of the dialog model. They need the filter_weblab sources (the repository next to this one, or FILTER_WEBLAB)
 * and are skipped without them.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {HAS_FILTER} from './register.mjs';

const skip = HAS_FILTER ? false : 'filter_weblab sources not found';
const load = async() => {
    const model = await import('../amd/src/model.js');
    const config = await import('filter_weblab/config');
    const embed = await import('../amd/src/embed.js');
    return {...model, ...config, ...embed};
};
const strings = new Proxy({}, {get: (t, key) => `[${String(key)}]`});

test('dialog context: preset groups, file modes, viewports, allowed libraries only', {skip}, async() => {
    const m = await load();
    const ctx = m.dialogContext(m.normalise({tabs: {js: 'hidden'}, libs: ['bootstrap']}), strings, ['bootstrap']);
    assert.equal(ctx.groups.length, 6);
    assert.equal(ctx.groups.reduce((n, g) => n + g.presets.length, 0), 56);
    assert.equal(ctx.groups[0].presets[0].name, '[preset_html_article]');
    const js = ctx.files.find((f) => f.name === 'js');
    assert.deepEqual(js.modes.map((x) => [x.value, x.selected]), [['editable', false], ['readonly', false], ['hidden', true]]);
    assert.equal(ctx.viewports.find((v) => v.selected).name, 'desktop');
    assert.deepEqual(ctx.libs, [{id: 'bootstrap', label: 'Bootstrap 5.3.9', checked: true}]);
    assert.equal(m.dialogContext(m.normalise({}), strings, []).haslibs, false);
});

test('every string the dialog uses exists in the shipped languages', {skip}, async() => {
    const m = await load();
    const keys = (file) => new Set([...fs.readFileSync(file, 'utf8').matchAll(/\$string\['([^']+)'\]/g)].map((x) => x[1]));
    const ui = fs.readFileSync(new URL('../amd/src/ui.js', import.meta.url), 'utf8');
    const tinyKeys = JSON.parse(ui.match(/const TINY_KEYS = (\[[^\]]*\])/)[1].replace(/'/g, '"').replace(/\s+/g, ''));
    for (const lang of ['en', 'sr_lt', 'sr_cr']) {
        const tiny = keys(new URL(`../lang/${lang}/tiny_weblab.php`, import.meta.url));
        tinyKeys.forEach((k) => assert.ok(tiny.has(k), `${lang} tiny ${k}`));
        const filterFile = new URL(`../../moodle-filter_weblab/lang/${lang}/filter_weblab.php`, import.meta.url);
        const filter = keys(filterFile);
        m.filterStringKeys().forEach((k) => assert.ok(filter.has(k), `${lang} filter ${k}`));
    }
});

test('a preset replaces files, tabs and libraries but keeps the checks', {skip}, async() => {
    const m = await load();
    const current = m.normalise({assertions: [{type: 'dom_exists', selector: 'h1'}]});
    const cfg = m.fromPreset('css_grid_cards', current);
    assert.ok(cfg.files.html.includes('class="grid"'));
    assert.deepEqual(cfg.tabs, {html: 'readonly', css: 'editable', js: 'hidden'});
    assert.deepEqual(cfg.assertions, current.assertions);
    assert.equal(m.fromPreset('nothing', current), null);
    const translated = m.fromPreset('js_vat', current, {preset_js_vat_task: 'Zadatak: PDV.'});
    assert.ok(translated.files.js.includes('// Zadatak: PDV.'));
    assert.ok(m.filterStringKeys().includes('preset_css_position_badge_task2'));
});

test('the saved configuration: modes, libraries, width, auto-run; round trip through the embed', {skip}, async() => {
    const m = await load();
    const current = m.normalise({libs: ['jquery', 'react'], assertions: [{type: 'x'}]});
    const r = m.buildConfig(current, {
        files: {html: '<p>a</p>', css: 'p{}', js: ''},
        tabs: {html: 'readonly', css: 'editable', js: 'hidden'},
        viewport: 'mobile',
        autorun: false,
        libs: {jquery: false, bootstrap: true},
    });
    assert.equal(r.ok, true);
    assert.deepEqual(r.config.libs, ['bootstrap', 'react']);
    assert.equal(r.config.viewport, 'mobile');
    assert.equal(r.config.autorun, false);
    assert.deepEqual(r.config.assertions, [{type: 'x'}]);
    const html = m.buildEmbedHtml(r.config, 'p').html;
    const raw = html.match(/data-config="([^"]*)"/)[1]
        .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    assert.deepEqual(m.normalise(m.parseEmbedConfig(raw)), r.config);
});

test('all files hidden is refused', {skip}, async() => {
    const m = await load();
    const r = m.buildConfig(m.normalise({}), {files: {}, tabs: {html: 'hidden', css: 'hidden', js: 'hidden'},
        viewport: 'desktop', autorun: true, libs: {}});
    assert.deepEqual(r, {ok: false, error: 'novisible'});
});

test('an exercise of three files becomes a site that keeps its modes', {skip}, async() => {
    const m = await load();
    const classic = m.normalise({files: {html: '<p>a</p>', css: 'p{}'}, tabs: {html: 'readonly', js: 'hidden'},
        assertions: [{type: 'x'}]});
    const site = m.makeSite(classic);
    assert.deepEqual(Object.keys(site.files), ['index.html', 'script.js', 'style.css']);
    assert.deepEqual(site.tabs, {'index.html': 'readonly', 'style.css': 'editable', 'script.js': 'hidden'});
    assert.equal(site.linkmode, 'auto');
    assert.deepEqual(site.assertions, classic.assertions);
    assert.equal(m.dialogContext(site, strings, []).site, true);
    assert.equal(m.dialogContext(classic, strings, []).site, false);
});

test('a site is saved with all its files, their modes and the link mode', {skip}, async() => {
    const m = await load();
    const current = m.makeSite(m.normalise({}));
    const values = {
        files: {'index.html': '<a href="html/a.html">a</a>', 'html/a.html': 'A'},
        tabs: {'html/a.html': 'readonly'},
        linkmode: 'manual',
        viewport: 'desktop',
        autorun: true,
        libs: {},
    };
    const r = m.buildConfig(current, values);
    assert.deepEqual(r.config.files, values.files);
    assert.deepEqual(r.config.tabs, {'index.html': 'editable', 'html/a.html': 'readonly'});
    assert.equal(r.config.linkmode, 'manual');
    const hidden = m.buildConfig(current, Object.assign({}, values, {tabs: {'index.html': 'hidden', 'html/a.html': 'hidden'}}));
    assert.deepEqual(hidden, {ok: false, error: 'novisible'});
    // A preset is an exercise of three files again.
    assert.ok(m.fromPreset('css_grid_cards', r.config).files.html);
});

