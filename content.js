// content.js
// Skeleton script for the UADE survey auto-completer extension.

(function () {
  /**
   * Evaluate-button coordinates taken from the provided XPaths. We generalize the
   * table/row structure so you only need to extend the row arrays if more entries
   * appear. Column indices reflect the "Evaluar" buttons in each listing.
   */
  const LISTING_CONFIG = {
    // Table[1] rows ("Clases No Respondidas") hold course-level "Evaluar" buttons.
    subject: {
      tableIndex: 1,
      columnIndex: 4,
      rowIndices: [8, 9, 10, 11, 12, 13] // allows up to 6 course entries
    },

    // Table[3] rows ("Evaluación de tus directores de carrera") hold professor buttons.
    professor: {
      tableIndex: 3,
      columnIndex: 3,
      rowIndices: [6, 7, 8] // expand if the page ever lists multiple docentes
    }
  };

  const SURVEY_CONFIG = {
    // TODO: parameterize if the DOM changes across subjects/professors.
    stepRootsXPath: '/html/body/form/div[4]/div[2]/div/ul/li',

    // Each step uses several <fieldset> blocks containing the slider controls.
    sliderFieldsetXPath: 'div/ul/li/div/div/fieldset',

    // Arrow buttons inside each slider (a[2] is the right arrow = "No evaluar").
    sliderArrowSelector: 'div/div/div/a:nth-of-type(2)',

    // Buttons at the bottom of each step.
    continueButtonXPath: 'div/ul/li/div/div/input[1]',
    finishButtonXPath: 'div/ul/li/div/div/input[1]', // reused on the final step

    // Confirmation dialog after finishing.
    confirmButtonXPath: '/html/body/div[2]/div/div[6]/button[1]'
  };

  const SURVEY_STEPS = [
    { type: 'subject-slider', fieldsetCount: 2, buttonType: 'continue' },
    { type: 'subject-slider', fieldsetCount: 6, buttonType: 'continue' },
    { type: 'subject-slider', fieldsetCount: 2, buttonType: 'continue' },
    { type: 'subject-slider', fieldsetCount: 0, buttonType: 'finish', isFinal: true }
  ];

  const DIRECTOR_STEPS = [
    { type: 'director-radio', radioXPaths: [
      '/html/body/form/div[4]/div[2]/div/ul/li[1]/div/ul/li/div/div/fieldset[1]/div/table/tbody/tr[2]/td/input',
      '/html/body/form/div[4]/div[2]/div/ul/li[1]/div/ul/li/div/div/fieldset[2]/div/table/tbody/tr[3]/td/input',
      '/html/body/form/div[4]/div[2]/div/ul/li[1]/div/ul/li/div/div/fieldset[3]/div/table/tbody/tr[4]/td/input'
    ], buttonXPath: '/html/body/form/div[4]/div[2]/div/ul/li[1]/div/ul/li/div/div/input' },
    { type: 'director-final', buttonXPath: '/html/body/form/div[4]/div[2]/div/ul/li[2]/div/ul/li/div/div/input[1]', isFinal: true }
  ];

  const DIRECTOR_DETECT_XPATH = '/html/body/form/div[4]/div[2]/div/ul/li[1]/div/ul/li/div/div/fieldset[1]/div/table/tbody/tr[2]/td/input';

  function buildEvaluateXPath(tableIndex, rowIndex, columnIndex) {
    return `/html/body/form/div[3]/table[${tableIndex}]/tbody/tr[${rowIndex}]/td[${columnIndex}]/input`;
  }

  function clickByXPath(xpath) {
    const result = document.evaluate(
      xpath,
      document,
      null,
      XPathResult.FIRST_ORDERED_NODE_TYPE,
      null
    );

    const node = result.singleNodeValue;
    if (node instanceof HTMLElement) {
      node.click();
      return true;
    }
    return false;
  }

  function clickListingEvaluateButtons() {
    let clickedAny = false;

    Object.values(LISTING_CONFIG).forEach(({ tableIndex, columnIndex, rowIndices }) => {
      rowIndices.forEach((rowIndex) => {
        const xpath = buildEvaluateXPath(tableIndex, rowIndex, columnIndex);
        clickedAny = clickByXPath(xpath) || clickedAny;
      });
    });

    return clickedAny;
  }

  /**
   * Placeholder for the inner survey automation. Once selectors are known, update
   * the logic to set every question to "No evaluar" and advance through each step.
   */
  function findNodesByXPath(baseNode, xpath) {
    const snapshot = document.evaluate(
      xpath,
      baseNode,
      null,
      XPathResult.ORDERED_NODE_SNAPSHOT_TYPE,
      null
    );
    const nodes = [];
    for (let i = 0; i < snapshot.snapshotLength; i += 1) {
      nodes.push(snapshot.snapshotItem(i));
    }
    return nodes;
  }

  function clickArrowWithin(fieldset) {
    if (!fieldset) return;
    const arrow = fieldset.querySelector(SURVEY_CONFIG.sliderArrowSelector);
    if (arrow instanceof HTMLElement) {
      arrow.click();
    }
  }

  function clickAllSliderArrows(stepNode, limit) {
    const fieldsets = findNodesByXPath(stepNode, SURVEY_CONFIG.sliderFieldsetXPath);
    fieldsets.slice(0, limit).forEach((fieldset) => clickArrowWithin(fieldset));
  }

  function clickButtonWithin(stepNode, relativeXPath) {
    const button = document.evaluate(
      relativeXPath,
      stepNode,
      null,
      XPathResult.FIRST_ORDERED_NODE_TYPE,
      null
    ).singleNodeValue;

    if (button instanceof HTMLElement) {
      button.click();
      return true;
    }
    return false;
  }

  function processSliderSurvey() {
    const steps = findNodesByXPath(document.body, SURVEY_CONFIG.stepRootsXPath);

    let currentIndex = 0;

    function handleNextStep() {
      const config = SURVEY_STEPS[currentIndex];
      if (!config) return;

      const stepNode = steps[currentIndex];
      if (!stepNode || !(stepNode instanceof HTMLElement)) {
        currentIndex += 1;
        handleNextStep();
        return;
      }

      if (config.fieldsetCount > 0) {
        clickAllSliderArrows(stepNode, config.fieldsetCount);
      }

      let buttonClicked = false;
      if (config.buttonType === 'continue') {
        buttonClicked = clickButtonWithin(stepNode, SURVEY_CONFIG.continueButtonXPath);
      } else if (config.buttonType === 'finish') {
        buttonClicked = clickButtonWithin(stepNode, SURVEY_CONFIG.finishButtonXPath);
      }

      currentIndex += 1;

      const delay = buttonClicked ? 600 : 200;
      if (config.isFinal) {
        setTimeout(() => {
          clickByXPath(SURVEY_CONFIG.confirmButtonXPath);
        }, delay);
      } else {
        setTimeout(handleNextStep, delay);
      }
    }

    handleNextStep();
  }

  function processDirectorSurvey() {
    let index = 0;

    function advance() {
      const config = DIRECTOR_STEPS[index];
      if (!config) return;

      if (config.radioXPaths) {
        config.radioXPaths.forEach((radioXPath) => {
          clickByXPath(radioXPath);
        });
      }

      let buttonClicked = false;
      if (config.buttonXPath) {
        buttonClicked = clickByXPath(config.buttonXPath);
      }

      index += 1;

      const delay = buttonClicked ? 600 : 200;
      if (config.isFinal) {
        setTimeout(() => {
          clickByXPath(SURVEY_CONFIG.confirmButtonXPath);
        }, delay);
      } else {
        setTimeout(advance, delay);
      }
    }

    advance();
  }

  function processCurrentPage() {
    const handledListing = clickListingEvaluateButtons();
    if (handledListing) {
      console.info('[UADE AutoCompleter] Attempted to open pending evaluations.');
      return;
    }

    // Otherwise, we might already be inside an evaluation wizard.
    const directorNode = document.evaluate(
      DIRECTOR_DETECT_XPATH,
      document,
      null,
      XPathResult.FIRST_ORDERED_NODE_TYPE,
      null
    ).singleNodeValue;

    if (directorNode) {
      processDirectorSurvey();
    } else {
      processSliderSurvey();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', processCurrentPage);
  } else {
    processCurrentPage();
  }
})();

