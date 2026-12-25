# WebLab for TinyMCE (tiny_weblab)

**Website:** [WebLab on CodeLab Edu](https://codelabedu.com/html-css-javascript-sandbox-moodle) · [playground](https://codelabedu.com/play-weblab) · [free question packs](https://codelabedu.com/packs)

A TinyMCE button that inserts a WebLab exercise (HTML, CSS and JavaScript with a live preview) into any Moodle text.
The exercise is shown by the WebLab filter (`filter_weblab`), which this plugin requires.

**Status: 0.4.0 alpha.**

## What's New in v0.4.0

- The dialog makes and edits **sites of several files**.

## What's New in v0.3.1

- Exercises are inserted with their **tasks** in the language of the user.

## What's New in v0.3.0

- The dialog offers the 70 built-in exercises of `filter_weblab` 0.13.0, including the groups of the curriculum 2024.

## The dialog

The WebLab button opens a dialog (it edits the exercise when the cursor is in one; a double click on an exercise does
the same):

- **Start from a built-in exercise**: 74 presets in six groups (HTML, CSS, JavaScript, libraries, Web design 2 and Web programming 3 of the curriculum 2024).
- **Files for students**: each of index.html, style.css and script.js is editable, read-only or hidden. At least one
  must be visible.
- **Make a site of several files** turns the three files into a site: the files are created, renamed and deleted in
  the editor, where each one is also set editable, read-only or hidden. *Add style.css and script.js to every page*
  can be turned off, so a page gets only what it links.
- **Starting width** (Desktop, Tablet, Mobile), **Auto-run at the start** and the **libraries** (jQuery, Bootstrap)
  that the administrator allows in the WebLab filter settings.
- The teacher edits every file, hidden ones too, in the WebLab editor with its live preview.

## Requirements

Moodle 4.5 to 5.3, PHP 8.2 or later, `filter_weblab` 0.6.0 or later.

## Support the project

This plugin is free and open source, and every feature in it stays free. If it is useful in your teaching, you can support its development:

- [Sponsor on GitHub](https://github.com/sponsors/blagojevicboban)
- [Donate via PayPal](https://paypal.me/blagojevicboban)

A donation is voluntary. It does not unlock features or buy support. Bug reports and ideas are just as welcome in the issue tracker of this repository.

## License

GNU GPL v3 or later.
