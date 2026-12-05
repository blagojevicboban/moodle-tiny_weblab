# WebLab for TinyMCE (tiny_weblab)

A TinyMCE button that inserts a WebLab exercise (HTML, CSS and JavaScript with a live preview) into any Moodle text.
The exercise is shown by the WebLab filter (`filter_weblab`), which this plugin requires.

**Status: 0.2.0 alpha (phase 2).**

## The dialog

The WebLab button opens a dialog (it edits the exercise when the cursor is in one; a double click on an exercise does
the same):

- **Start from a built-in exercise**: 56 presets in six groups (HTML, CSS, JavaScript, libraries, Web design 2 and Web programming 3 of the curriculum 2024).
- **Files for students**: each of index.html, style.css and script.js is editable, read-only or hidden. At least one
  must be visible.
- **Starting width** (Desktop, Tablet, Mobile), **Auto-run at the start** and the **libraries** (jQuery, Bootstrap)
  that the administrator allows in the WebLab filter settings.
- The teacher edits every file, hidden ones too, in the WebLab editor with its live preview.

## Requirements

Moodle 4.5 to 5.3, PHP 8.2 or later, `filter_weblab` 0.2.0 or later.

## License

GNU GPL v3 or later.
