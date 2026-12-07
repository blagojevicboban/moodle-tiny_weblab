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
 * The WebLab dialog in TinyMCE: insert a new exercise or edit an existing one.
 *
 * The teacher edits every file (hidden ones too) in the WebLab widget of filter_weblab, with its live preview, and sets
 * what students get: the mode of each file, the starting width, Auto-run and the library packs.
 *
 * @module     tiny_weblab/ui
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import ModalSaveCancel from 'core/modal_save_cancel';
import ModalEvents from 'core/modal_events';
import Templates from 'core/templates';
import Notification from 'core/notification';
import {getStrings} from 'core/str';
import {mount} from 'filter_weblab/viewer';
import {normalise, FILES} from 'filter_weblab/config';
import {isSite} from 'filter_weblab/engine/site';
import {component} from './common';
import {STARTER, MAX_CONFIG_BYTES, buildEmbedHtml, parseEmbedConfig} from './embed';
import {dialogContext, filterStringKeys, fromPreset, makeSite, buildConfig} from './model';
import {getAllowedLibs, getAllowedHosts} from './options';

const TINY_KEYS = ['dialogtitle', 'insert', 'update', 'placeholder', 'tab_editable', 'tab_readonly', 'tab_hidden',
    'error_novisible', 'error_toolarge', 'mountfailed'];

/**
 * Load the strings of the dialog.
 *
 * @returns {Promise<Object>} strings by key
 */
const loadStrings = async() => {
    const requests = TINY_KEYS.map((key) => ({key, component, param: key === 'error_toolarge' ?
        Math.round(MAX_CONFIG_BYTES / 1024) : undefined}))
        .concat(filterStringKeys().map((key) => ({key, component: 'filter_weblab'})));
    const values = await getStrings(requests);
    const strings = {};
    requests.forEach((request, i) => {
        strings[request.key] = values[i];
    });
    return strings;
};

/**
 * Open the dialog.
 *
 * @param {Object} editor TinyMCE editor
 * @param {Element|null} [existingNode] the .weblab-embed element when editing
 * @returns {Promise<void>}
 */
export const openDialog = async(editor, existingNode = null) => {
    const existing = existingNode ? parseEmbedConfig(existingNode.getAttribute('data-config')) : null;
    let current = normalise(existing || STARTER);
    const allowedLibs = getAllowedLibs(editor);
    const allowedHosts = getAllowedHosts(editor);
    const strings = await loadStrings();
    const body = await Templates.render('tiny_weblab/dialog', dialogContext(current, strings, allowedLibs));
    const modal = await ModalSaveCancel.create({title: strings.dialogtitle, body, large: true, removeOnClose: true});
    modal.getModal().addClass('tiny-weblab-modal');
    modal.setSaveButtonText(existing ? strings.update : strings.insert);
    const root = modal.getBody()[0];
    const error = root.querySelector('[data-region="error"]');
    const showError = (text) => {
        error.textContent = text;
        error.classList.remove('d-none');
    };

    let widget = null;
    let generation = 0;
    /** Show the settings that fit the exercise: three files, or a site of several files. */
    const showKind = () => {
        const site = isSite(current.files);
        root.querySelectorAll('[data-kind]').forEach((el) => {
            el.classList.toggle('d-none', (el.dataset.kind === 'site') !== site);
        });
    };
    /**
     * Read the settings of the dialog.
     *
     * @returns {Object}
     */
    const readValues = () => {
        const site = isSite(current.files);
        let tabs = {};
        if (site) {
            tabs = widget ? widget.getTabs() : current.tabs;
        } else {
            root.querySelectorAll('[data-mode]').forEach((select) => {
                tabs[select.dataset.mode] = select.value;
            });
        }
        const libs = {};
        root.querySelectorAll('[data-lib]').forEach((box) => {
            libs[box.dataset.lib] = box.checked;
        });
        return {
            files: widget ? widget.getFiles() : current.files,
            tabs,
            linkmode: root.querySelector('[data-setting="linkauto"]').checked ? 'auto' : 'manual',
            viewport: root.querySelector('[data-setting="viewport"]').value,
            autorun: root.querySelector('[data-setting="autorun"]').checked,
            libs,
            media: widget ? widget.getMedia() : current.media,
            api: widget ? widget.getApi() : current.api,
        };
    };
    /**
     * (Re)build the editor with every file editable, from the given configuration.
     *
     * @param {Object} cfg normalised configuration
     */
    const mountEditor = async(cfg) => {
        const id = ++generation;
        if (widget) {
            widget.destroy();
            widget = null;
        }
        // The editor of a site sets the modes of its files itself; every file stays editable for the teacher.
        const site = isSite(cfg.files);
        const tabs = site ? cfg.tabs : Object.fromEntries(FILES.map((name) => [name, 'editable']));
        const host = root.querySelector('[data-region="mount"]');
        const created = await mount(host, Object.assign({}, cfg, {tabs, autorun: true}), {
            allowedLibs, allowedHosts, manageModes: site, manageMedia: true, manageApi: true,
        });
        if (id !== generation) {
            created.destroy();
            return;
        }
        widget = created;
    };
    const remount = () => {
        const values = readValues();
        const site = isSite(current.files);
        const result = buildConfig(current, Object.assign({}, values, {tabs: site ? {} : current.tabs}));
        if (result.ok) {
            // The modes of a site live in its editor: keep them over the new one.
            current = site ? Object.assign(result.config, {tabs: values.tabs}) : result.config;
        }
        mountEditor(current).catch(() => showError(strings.mountfailed));
    };

    root.addEventListener('change', (e) => {
        if (e.target.matches('[data-action="preset"]') && e.target.value) {
            const cfg = fromPreset(e.target.value, current, strings);
            if (!cfg) {
                return;
            }
            current = cfg;
            showKind();
            root.querySelectorAll('[data-mode]').forEach((select) => {
                select.value = cfg.tabs[select.dataset.mode];
            });
            root.querySelector('[data-setting="viewport"]').value = cfg.viewport;
            root.querySelector('[data-setting="autorun"]').checked = cfg.autorun;
            root.querySelectorAll('[data-lib]').forEach((box) => {
                box.checked = cfg.libs.includes(box.dataset.lib);
            });
            mountEditor(cfg).catch(() => showError(strings.mountfailed));
        } else if (e.target.matches('[data-lib], [data-setting="linkauto"]')) {
            remount();
        } else if (e.target.matches('[data-mode]')) {
            error.classList.add('d-none');
        }
    });

    root.addEventListener('click', (e) => {
        if (!e.target.closest('[data-action="makesite"]')) {
            return;
        }
        const result = buildConfig(current, readValues());
        if (!result.ok) {
            showError(strings[`error_${result.error}`]);
            return;
        }
        error.classList.add('d-none');
        current = makeSite(result.config);
        showKind();
        root.querySelector('[data-setting="linkauto"]').checked = true;
        // The button is gone: the focus goes to the first setting of the site.
        root.querySelector('[data-setting="linkauto"]').focus();
        mountEditor(current).catch(() => showError(strings.mountfailed));
    });

    modal.getRoot().on(ModalEvents.shown, () => {
        if (!widget) {
            mountEditor(current).catch(() => showError(strings.mountfailed));
        }
    });
    modal.getRoot().on(ModalEvents.hidden, () => {
        generation++;
        if (widget) {
            widget.destroy();
            widget = null;
        }
    });
    modal.getRoot().on(ModalEvents.save, (e) => {
        const result = buildConfig(current, readValues());
        if (!result.ok) {
            e.preventDefault();
            showError(strings[`error_${result.error}`]);
            return;
        }
        const embed = buildEmbedHtml(result.config, strings.placeholder);
        if (!embed.ok) {
            e.preventDefault();
            showError(embed.error === 'too_large' ? strings.error_toolarge : strings.mountfailed);
            return;
        }
        if (existingNode) {
            editor.dom.setOuterHTML(existingNode, embed.html);
        } else {
            editor.insertContent(`${embed.html}<p></p>`);
        }
        editor.nodeChanged();
    });
    modal.show();
};

/**
 * Open the dialog and report errors.
 *
 * @param {Object} editor
 * @param {Element|null} [existingNode]
 */
export const open = (editor, existingNode = null) => {
    openDialog(editor, existingNode).catch(Notification.exception);
};
