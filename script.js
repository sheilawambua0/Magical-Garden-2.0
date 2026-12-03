/* ===== MEMBER 4: Garden visual state ===== */
(function initGardenState() {
  // Connect each activity to the garden section it should brighten.
  const ACTIVITY_TO_SECTION = {
    flowerMatch: 'flower-patch',
    helpBee: 'bee-area',
    butterflyGarden: 'butterfly-area',
  };

  // Called whenever an activity is completed.
  window.onActivityComplete = function onActivityComplete(activityId) {
    const sectionId = ACTIVITY_TO_SECTION[activityId];
    if (!sectionId) return;

    const section = document.getElementById(sectionId);
    if (!section || section.classList.contains('is-complete')) return;

    section.classList.add('is-complete');
    const badge = section.querySelector('.done-badge');
    if (badge) badge.hidden = false;

    updateProgress();
  };

  // Update the garden text and progress display.
  function updateProgress() {
    const done = document.querySelectorAll('.garden-section.is-complete').length;
    const text = document.getElementById('progress-text');
    if (text) text.textContent = `${done} of 3 garden tasks complete`;

    const progressLabel = document.querySelector('.garden-progress__label strong');
    if (progressLabel) progressLabel.textContent = `${done} of 3 complete`;

    const progressTrack = document.querySelector('.garden-progress__track');
    if (progressTrack) {
      const segments = progressTrack.querySelectorAll(':scope > span');
      segments.forEach((segment, index) => {
        segment.classList.toggle('is-complete', index < done);
      });
      progressTrack.setAttribute('aria-valuenow', String(done));
      progressTrack.setAttribute('aria-valuetext', `${done} of 3 tasks complete`);
    }

    const gardenProgress = document.querySelector('.garden-progress');
    if (gardenProgress) {
      gardenProgress.setAttribute('aria-label', `Garden tasks: ${done} of 3 complete`);
    }

    const hint = document.querySelector('.garden-progress__hint');
    if (hint) {
      const remaining = 3 - done;
      hint.textContent = remaining === 0
        ? 'Your garden is blooming!'
        : remaining === 1
          ? 'One more patch to bloom!'
          : `${remaining} more patches to bloom!`;
    }

    if (done === 3) showCompletion();
  }

  // Show the final message only after all three activities are complete.
  function showCompletion() {
    const panel = document.getElementById('completion-panel');
    if (panel) {
      panel.hidden = false;
      panel.querySelector('#play-again')?.focus();
    }
  }

  function resetGarden() {
    document.querySelectorAll('.garden-section.is-complete')
      .forEach(s => s.classList.remove('is-complete'));
    document.querySelectorAll('.done-badge').forEach(b => b.hidden = true);
    const panel = document.getElementById('completion-panel');
    if (panel) panel.hidden = true;
    const text = document.getElementById('progress-text');
    if (text) text.textContent = '0 of 3 garden tasks complete';
    updateProgress();
  }

  // Play Again resets the garden and any activity progress.
  document.addEventListener('click', (e) => {
    if (e.target.id === 'play-again') {
      resetGarden();
      if (typeof window.resetApp === 'function') window.resetApp();
    }
  });

  // Make reset available to the shared app.
  window.resetGarden = resetGarden;

  // Open the Butterfly Garden activity screen.
  const butterflyButton = document.querySelector(
    'button[data-activity="butterflyGarden"]'
  );
  const gardenScreen = document.getElementById('screen-garden');
  const activityScreen = document.getElementById('activity-container');

  butterflyButton?.addEventListener('click', () => {
    if (gardenScreen) gardenScreen.hidden = true;
    if (activityScreen) activityScreen.hidden = false;
  });

  // Return to the garden hub from the activity.
  const backButton = document.getElementById('back-btn');
  backButton?.addEventListener('click', () => {
    if (activityScreen) activityScreen.hidden = true;
    if (gardenScreen) gardenScreen.hidden = false;
  });
})();
/* ===== end MEMBER 4 ===== */

/* ===== MEMBER 3: Butterfly Garden matching ===== */
(function initButterflyGarden() {
  // Find the butterfly cards, flower cards and progress elements.
  const butterflyCards = [...document.querySelectorAll('.match-card[data-butterfly]')];
  const flowerCards = [...document.querySelectorAll('.match-card[data-flower]')];
  const pairProgress = document.querySelector('.pair-progress');
  const statusText = document.querySelector('.activity-status > span:last-child');
  const statusIcon = document.querySelector('.activity-status .status-icon');
  let selectedButterfly = null;
  let matchedCount = 0;

  if (!butterflyCards.length || !flowerCards.length) return;

  // Show selection and matching feedback.
  function setStatus(message, icon = '→') {
    if (statusText) statusText.textContent = message;
    if (statusIcon) statusIcon.textContent = icon;
  }

  function clearButterflySelection() {
    selectedButterfly = null;
    butterflyCards.forEach(card => {
      if (!card.disabled) {
        card.classList.remove('is-selected');
        card.setAttribute('aria-pressed', 'false');
      }
    });
  }

  function clearFlowerSelection() {
    flowerCards.forEach(card => {
      if (!card.disabled) {
        card.classList.remove('is-selected');
        card.setAttribute('aria-pressed', 'false');
      }
    });
  }

  function updatePairProgress() {
    if (pairProgress) {
      pairProgress.textContent = `${matchedCount} of 3 pairs matched`;
    }
  }

  // Select a butterfly.
  butterflyCards.forEach(card => {
    card.addEventListener('click', () => {
      if (card.disabled) return;

      const wasSelected = card.classList.contains('is-selected');
      clearButterflySelection();
      clearFlowerSelection();

      if (wasSelected) {
        setStatus('Choose any butterfly to start your next match.');
        return;
      }

      selectedButterfly = card.dataset.butterfly;
      card.classList.add('is-selected');
      card.setAttribute('aria-pressed', 'true');
      setStatus(`Now find the flower that matches the ${selectedButterfly} butterfly.`);
    });
  });

  // Check the selected flower against the selected butterfly.
  flowerCards.forEach(card => {
    card.addEventListener('click', () => {
      if (card.disabled) return;

      if (!selectedButterfly) {
        setStatus('Choose a butterfly before choosing a flower.', '!');
        return;
      }

      clearFlowerSelection();
      card.classList.add('is-selected');
      card.setAttribute('aria-pressed', 'true');

      const selectedCard = butterflyCards.find(
        butterfly => butterfly.dataset.butterfly === selectedButterfly
      );
      const matched = card.dataset.flower === selectedButterfly;

      if (!matched) {
        clearButterflySelection();
        clearFlowerSelection();
        setStatus('Not quite — try another flower. You can do it!', '↻');
        return;
      }

      card.classList.remove('is-selected');
      card.classList.add('is-matched');
      card.setAttribute('aria-pressed', 'true');
      card.disabled = true;

      if (selectedCard) {
        selectedCard.classList.remove('is-selected');
        selectedCard.classList.add('is-matched');
        selectedCard.setAttribute('aria-pressed', 'true');
        selectedCard.disabled = true;
      }

      selectedButterfly = null;
      matchedCount += 1;
      updatePairProgress();
      clearFlowerSelection();

      if (matchedCount === 3) {
        setStatus('All three pairs matched — your butterfly garden is complete!', '✓');
        if (typeof window.onActivityComplete === 'function') {
          window.onActivityComplete('butterflyGarden');
        }
        window.location.hash = 'activity-complete';
      } else {
        setStatus(`${matchedCount} of 3 pairs matched. Nice work — choose another butterfly!`, '✓');
      }
    });
  });

  // Reset all butterfly choices so the activity can be played again.
  function resetButterflyGarden() {
    selectedButterfly = null;
    matchedCount = 0;

    [...butterflyCards, ...flowerCards].forEach(card => {
      card.disabled = false;
      card.classList.remove('is-selected', 'is-matched');
      card.setAttribute('aria-pressed', 'false');
    });

    updatePairProgress();
    setStatus('Choose any butterfly to start your first match.');
    if (window.location.hash === '#activity-complete') {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }

  // Return to the garden hub after the completion screen.
  document.querySelector('.activity-complete__return')?.addEventListener('click', () => {
    if (window.location.hash === '#activity-complete') {
      window.history.replaceState(null, '', window.location.pathname);
    }
    document.getElementById('activity-container').hidden = true;
    document.getElementById('screen-garden').hidden = false;
  });

  window.resetButterflyGarden = resetButterflyGarden;
  if (typeof window.resetApp !== 'function') {
    window.resetApp = resetButterflyGarden;
  }
})();
/* ===== end MEMBER 3 ===== */