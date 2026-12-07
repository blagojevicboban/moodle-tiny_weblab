# Changelog

## 0.6.0 (2026120706), 2026-12-07

- The dialog has a field with the fake REST API of the exercise as JSON (resources, delay, users and rules); a wrong
  JSON is refused with a message. The API is kept in the exercise (key api) and used by the preview.
- Requires filter_weblab 0.12.0.

## 0.5.0 (2026120705), 2026-12-07

- The dialog has a section Media files: add images, audio and video, write the source of each, remove them. The files
  are kept in the exercise (key media) and shown in the preview.
- Allowed hosts of filter_weblab reach the preview of the dialog.
- Requires filter_weblab 0.11.0.

## 0.4.0 (2026120600), 2026-12-06

- The dialog makes and edits sites of several files.
- Requires filter_weblab 0.6.0.

## 0.3.1 (2026120503), 2026-12-05

- Exercises picked in the dialog are inserted with their "Task:" comments in the language of the user.
- Requires filter_weblab 0.5.2.

## 0.3.0 (2026120502), 2026-12-05

- The dialog offers the 56 built-in exercises of filter_weblab 0.5.0, including the groups of the curriculum 2024.
- Requires filter_weblab 0.5.0.

## 0.2.2 - 2026-12-05 (stable)
- The embed card styles are in editor_styles.css, the only stylesheet Moodle loads into the editor, so the card shows. The toolbar icon is drawn as an outline: Moodle CSS filled the shapes.

## 0.2.1 - 2026-12-05 (stable)
- The embed in the editor is shown as a card with a header, as in CodeLab.

## 0.2.0 (2026120301), 2026-12-03

- Phase 2: the WebLab dialog. The button opens it (and edits the selected exercise); a double click on an exercise
  edits it. The teacher starts from one of the 15 built-in exercises or keeps the current files, edits every file
  (hidden ones too) in the WebLab editor with a live preview, and sets the mode of each file for students (editable,
  read-only, hidden), the starting width, Auto-run and the library packs the site allows.
- Hidden checks (assertions) of an edited exercise are kept. Requires filter_weblab 0.2.0.

## 0.1.0 (2026120300), 2026-12-03

- Phase 0 scaffold of tiny_weblab: version, language strings (en, sr_lt, sr_cr), privacy provider and CI.
