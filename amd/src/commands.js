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
 * Commands of tiny_weblab: the toolbar button and menu item insert a starter exercise.
 *
 * @module     tiny_weblab/commands
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {getStrings} from 'core/str';
import {component, buttonName, menuItemName, icon, iconSvg} from './common';
import {STARTER, buildEmbedHtml} from './embed';

/**
 * Set up the icon, the toolbar button and the menu item.
 *
 * @returns {Promise<Function>}
 */
export const getSetup = async() => {
    const [buttonTitle, menuTitle, placeholder] = await getStrings([
        {key: 'buttontitle', component},
        {key: 'menuitem', component},
        {key: 'placeholder', component},
    ]);

    return (editor) => {
        editor.ui.registry.addIcon(icon, iconSvg);
        const insert = () => {
            const result = buildEmbedHtml(STARTER, placeholder);
            if (result.ok) {
                editor.insertContent(result.html);
            }
        };
        editor.ui.registry.addButton(buttonName, {icon, tooltip: buttonTitle, onAction: insert});
        editor.ui.registry.addMenuItem(menuItemName, {icon, text: menuTitle, onAction: insert});
    };
};
