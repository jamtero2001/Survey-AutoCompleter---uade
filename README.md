UADE Survey AutoCompleter (Skeleton)
====================================

This Chrome extension skeleton is prepared to automate the UADE course evaluation survey by selecting "No evaluar" for every question, so that the "Continuar" and "Finalizar" buttons become available.

## Folder structure

- `manifest.json` – Basic Manifest V3 configuration with content script injection.
- `content.js` – Automates the table listings and contains slider-handling skeleton.

## What we still need

To finish the implementation, please collect the following for every screen of the survey:

- Provide confirmation of the slider structure in each step. Currently we assume:
  - Step 1 (auto-evaluación): 2 sliders, each with "right" arrow at `fieldset:nth-of-type(N) > div > div > div > a:nth-of-type(2)`.
  - Step 2 (docente titular): 6 sliders with identical structure.
  - Step 3 (docente ayudante): 2 sliders plus "Continuar" button inside the same container.
  - Step 4 (comentarios): only the "Finalizar" button.
- Confirm that clicking the provided arrow elements is sufficient to set "No evaluar". If the slider requires additional events or value adjustments, detail those events/inputs.
- Share any variations encountered (e.g., subjects with different numbers of sliders, additional confirmation dialogs) so the automation can be adjusted accordingly.

Once you supply these selectors, we can wire up `content.js` to:

- Iterate through all pages of the survey.
- Set every question to "No evaluar".
- Advance using the navigation buttons until the process ends.

Optional enhancements include a popup or keyboard shortcut to trigger the automation on demand instead of always running on page load.
