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
 * Editor options of tiny_weblab (sent by classes/plugininfo.php).
 *
 * @module     tiny_weblab/options
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import {getPluginOptionName} from 'editor_tiny/options';
import {pluginName} from './common';

const allowedLibsName = getPluginOptionName(pluginName, 'allowedlibs');
const allowedHostsName = getPluginOptionName(pluginName, 'allowedhosts');

/**
 * Register the options of the plugin with the editor.
 *
 * @param {TinyMCE} editor
 */
export const register = (editor) => {
    editor.options.register(allowedLibsName, {processor: 'array', 'default': []});
    editor.options.register(allowedHostsName, {processor: 'array', 'default': []});
};

/**
 * Library packs the site allows (filter_weblab setting Allowed libraries).
 *
 * @param {TinyMCE} editor
 * @returns {string[]}
 */
export const getAllowedLibs = (editor) => editor.options.get(allowedLibsName);

/**
 * Hosts the preview may load images, media and frames from (filter_weblab setting Allowed hosts).
 *
 * @param {TinyMCE} editor
 * @returns {string[]}
 */
export const getAllowedHosts = (editor) => editor.options.get(allowedHostsName);
