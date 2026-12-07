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
 * State of the WebLab dialog without the DOM: template context, preset loading and the resulting configuration.
 *
 * @module     tiny_weblab/model
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {FILES, FILE_NAMES, TAB_MODES, VIEWPORTS, normalise} from 'filter_weblab/config';
import {PRESETS, CATEGORIES, getPreset} from 'filter_weblab/presets';
import {PACKS} from 'filter_weblab/packs';
import {presetTasks, translateTasks} from 'filter_weblab/presettasks';
import {isSite, siteFiles, fromClassic, HOME, AUTO_STYLE, AUTO_SCRIPT} from 'filter_weblab/engine/site';

/**
 * Template context of the dialog.
 *
 * @param {Object} cfg normalised configuration
 * @param {Object} strings filter_weblab strings (preset_*, presetcat_*, viewport_*) and tiny strings (tab_*)
 * @param {string[]} allowedLibs pack ids the site allows
 * @returns {Object}
 */
export const dialogContext = (cfg, strings, allowedLibs) => {
    const libs = Object.keys(PACKS).filter((id) => allowedLibs.includes(id)).map((id) => ({
        id,
        label: `${PACKS[id].name} ${PACKS[id].version}`,
        checked: cfg.libs.includes(id),
    }));
    const site = isSite(cfg.files);
    return {
        site,
        linkauto: cfg.linkmode !== 'manual',
        groups: CATEGORIES.map((category) => ({
            label: strings[`presetcat_${category}`],
            presets: PRESETS.filter((p) => p.category === category).map((p) => ({
                id: p.id,
                name: strings[`preset_${p.id}`],
                description: strings[`preset_${p.id}_desc`],
            })),
        })),
        // The three files of an exercise; the modes of the files of a site are set in the editor.
        files: FILES.map((name) => ({
            name,
            filename: FILE_NAMES[name],
            modes: TAB_MODES.map((value) => ({value, label: strings[`tab_${value}`],
                selected: (site ? 'editable' : cfg.tabs[name]) === value})),
        })),
        viewports: VIEWPORTS.map((name) => ({name, label: strings[`viewport_${name}`], selected: cfg.viewport === name})),
        autorun: cfg.autorun,
        libs,
        haslibs: libs.length > 0,
    };
};

/**
 * Keys of the strings dialogContext() needs from filter_weblab.
 *
 * @returns {string[]}
 */
export const filterStringKeys = () => [
    ...CATEGORIES.map((c) => `presetcat_${c}`),
    ...PRESETS.flatMap((p) => [`preset_${p.id}`, `preset_${p.id}_desc`]),
    ...PRESETS.flatMap((p) => presetTasks(p.id).map((task) => task.key)),
    ...VIEWPORTS.map((v) => `viewport_${v}`),
];

/**
 * The configuration of a preset, keeping the hidden checks of the current one.
 *
 * @param {string} id preset id
 * @param {Object} current normalised configuration
 * @param {Object} [strings] filter_weblab strings by key; they translate the task comments
 * @returns {Object|null} normalised configuration, or null for an unknown preset
 */
export const fromPreset = (id, current, strings = {}) => {
    if (!getPreset(id)) {
        return null;
    }
    const cfg = normalise({preset: id, assertions: current.assertions});
    cfg.files = translateTasks(cfg.files, presetTasks(id).map((task) => strings[task.key]));
    return cfg;
};

/**
 * An exercise of three files as a site of several files: index.html, style.css and script.js keep their modes.
 *
 * @param {Object} current normalised configuration of three files
 * @returns {Object} normalised configuration of a site
 */
export const makeSite = (current) => normalise(Object.assign({}, current, {
    files: fromClassic(current.files),
    tabs: {[HOME]: current.tabs.html, [AUTO_STYLE]: current.tabs.css, [AUTO_SCRIPT]: current.tabs.js},
    linkmode: 'auto',
}));

/**
 * The configuration to save.
 *
 * @param {Object} current normalised configuration (assertions and libs the dialog does not show are kept)
 * @param {Object} values {files, tabs, viewport, autorun, libs: {id: checked}} read from the dialog; a site also
 *     has linkmode, and its files and tabs are keyed by path
 * @returns {{ok: true, config: Object}|{ok: false, error: string}}
 */
export const buildConfig = (current, values) => {
    const site = isSite(current.files);
    const given = site ? siteFiles(values.files) : values.files;
    const names = site ? Object.keys(given) : FILES;
    const tabs = {};
    names.forEach((name) => {
        tabs[name] = TAB_MODES.includes(values.tabs[name]) ? values.tabs[name] : 'editable';
    });
    if (names.every((name) => tabs[name] === 'hidden')) {
        return {ok: false, error: 'novisible'};
    }
    const libs = current.libs.filter((id) => !(id in values.libs));
    Object.keys(PACKS).forEach((id) => {
        if (values.libs[id]) {
            libs.push(id);
        }
    });
    const files = {};
    names.forEach((name) => {
        files[name] = typeof given[name] === 'string' ? given[name] : '';
    });
    const config = normalise({
        schema: 'weblab-v1',
        files,
        tabs,
        viewport: values.viewport,
        libs: Object.keys(PACKS).filter((id) => libs.includes(id)).concat(libs.filter((id) => !PACKS[id])),
        autorun: values.autorun,
        assertions: current.assertions,
        linkmode: values.linkmode,
        media: values.media,
        api: values.api,
    });
    return {ok: true, config};
};
