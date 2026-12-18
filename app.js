(function () {
  'use strict';

  var MOMO_RAW_NUMBER = '22956279323';
  var MOMO_DISPLAY_NUMBER = '+229 56 27 93 23';

  var QUOTE_NUMBER = '#2026-014';
  var QUOTE_SUBTOTAL_XOF = 155000;
  var QUOTE_DISCOUNT_RATE = 0.05;

  var VAULT_UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var VAULT_LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
  var VAULT_DIGITS = '0123456789';
  var VAULT_SYMBOLS = '!@#$%^&*()-_=+[]{}|;:,.<>?';
  var VAULT_SETS = [VAULT_UPPERCASE, VAULT_LOWERCASE, VAULT_DIGITS, VAULT_SYMBOLS];
  var VAULT_ALL_CHARS = VAULT_UPPERCASE + VAULT_LOWERCASE + VAULT_DIGITS + VAULT_SYMBOLS;
  var DEFAULT_VAULT_LENGTH = 16;

  function formatFcfa(amount) {
    var rounded = Math.round(Number(amount) || 0);
    var formatted = new Intl.NumberFormat('fr-FR')
      .format(rounded)
      .replace(/\u202f|\u00a0/g, ' ');
    return formatted + ' FCFA';
  }

  function clampNonNegativeNumber(value, maxLimit) {
    var parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 0) return 0;
    if (typeof maxLimit === 'number' && parsed > maxLimit) return maxLimit;
    return parsed;
  }

  function copyTextWithStatus(textToCopy, feedbackElement, successMessage, fallbackMessage) {
    if (!feedbackElement) return;

    var hasClipboardApi =
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function';

    if (!hasClipboardApi) {
      feedbackElement.textContent = fallbackMessage;
      return;
    }

    navigator.clipboard
      .writeText(textToCopy)
      .then(function () {
        feedbackElement.textContent = successMessage;
      })
      .catch(function () {
        feedbackElement.textContent = fallbackMessage;
      });
  }

  function initCopyControls() {
    var shaButton = document.getElementById('copy-sha-btn');
    var shaFeedback = document.getElementById('sha-feedback');
    var shaSource = document.getElementById('apk-sha256');
    if (shaButton && shaFeedback && shaSource) {
      shaButton.addEventListener('click', function () {
        var shaText = (shaSource.textContent || '').trim();
        copyTextWithStatus(
          shaText,
          shaFeedback,
          'Empreinte SHA-256 copiée dans le presse-papiers.',
          'Copie manuelle requise : ' + shaText
        );
      });
    }

    var momoButton = document.getElementById('copy-momo-btn');
    var momoFeedback = document.getElementById('copy-feedback');
    if (momoButton && momoFeedback) {
      momoButton.addEventListener('click', function () {
        copyTextWithStatus(
          MOMO_RAW_NUMBER,
          momoFeedback,
          'Numéro MTN MoMo copié (' + MOMO_RAW_NUMBER + '). Merci pour votre soutien.',
          'Numéro MTN MoMo : ' + MOMO_DISPLAY_NUMBER
        );
      });
    }
  }

  function initPhoneThemeToggle() {
    var phoneFrame = document.getElementById('phone-frame');
    var toggleButton = document.getElementById('phone-theme-toggle');
    if (!phoneFrame || !toggleButton) return;

    var toggleLabel = document.getElementById('phone-theme-label') || toggleButton;

    toggleButton.addEventListener('click', function () {
      var isDarkNow = phoneFrame.classList.toggle('phone-frame--dark');
      toggleButton.setAttribute('aria-pressed', String(isDarkNow));
      toggleLabel.textContent = isDarkNow ? 'Clair' : 'Sombre';
    });
  }

  function initPhoneTabs() {
    var tabButtons = Array.prototype.slice.call(
      document.querySelectorAll('.phone-tablist [role="tab"]')
    );
    var tabPanels = Array.prototype.slice.call(
      document.querySelectorAll('.phone-screen [role="tabpanel"]')
    );
    var bottomNavButtons = Array.prototype.slice.call(
      document.querySelectorAll('.phone-bottom-nav [data-sync-tab]')
    );
    if (tabButtons.length === 0 || tabPanels.length === 0) return;

    function activateTab(targetTab, shouldFocus) {
      var targetPanelId = targetTab.getAttribute('aria-controls');
      var targetKey = targetTab.id.replace('tab-', '');

      tabButtons.forEach(function (tab) {
        var isActive = tab === targetTab;
        tab.setAttribute('aria-selected', String(isActive));
        tab.setAttribute('tabindex', isActive ? '0' : '-1');
      });

      tabPanels.forEach(function (panel) {
        panel.hidden = panel.id !== targetPanelId;
      });

      bottomNavButtons.forEach(function (navButton) {
        var isCurrent = navButton.getAttribute('data-sync-tab') === targetKey;
        navButton.classList.toggle('is-active', isCurrent);
        if (isCurrent) {
          navButton.setAttribute('aria-current', 'page');
        } else {
          navButton.removeAttribute('aria-current');
        }
      });

      if (shouldFocus) {
        targetTab.focus();
      }
    }

    function handleTabKeydown(event, currentIndex) {
      var nextIndex = currentIndex;
      if (event.key === 'ArrowRight') {
        nextIndex = (currentIndex + 1) % tabButtons.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (currentIndex - 1 + tabButtons.length) % tabButtons.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = tabButtons.length - 1;
      } else {
        return;
      }

      event.preventDefault();
      activateTab(tabButtons[nextIndex], true);
    }

    tabButtons.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activateTab(tab, false);
      });
      tab.addEventListener('keydown', function (event) {
        handleTabKeydown(event, index);
      });
    });

    bottomNavButtons.forEach(function (navButton) {
      navButton.addEventListener('click', function () {
        var targetKey = navButton.getAttribute('data-sync-tab');
        var matchingTab = document.getElementById('tab-' + targetKey);
        if (matchingTab) {
          activateTab(matchingTab, false);
        }
      });
    });

    var shortcutButtons = Array.prototype.slice.call(
      document.querySelectorAll('[data-open-tab]')
    );
    shortcutButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var targetKey = button.getAttribute('data-open-tab');
        var matchingTab = document.getElementById('tab-' + targetKey);
        if (matchingTab) {
          activateTab(matchingTab, true);
        }
      });
    });
  }

  function initQuoteSimulator() {
    var discountToggle = document.getElementById('quote-discount-toggle');
    var discountOutput = document.getElementById('quote-discount');
    var totalOutput = document.getElementById('quote-total');
    var exportButton = document.getElementById('quote-export-btn');
    var exportStatus = document.getElementById('quote-export-status');

    if (!discountToggle || !discountOutput || !totalOutput || !exportButton || !exportStatus) {
      return;
    }

    function getCurrentQuoteAmounts() {
      var hasDiscount = discountToggle.checked;
      var discountAmount = hasDiscount ? Math.round(QUOTE_SUBTOTAL_XOF * QUOTE_DISCOUNT_RATE) : 0;
      var netTotal = QUOTE_SUBTOTAL_XOF - discountAmount;
      return { discountAmount: discountAmount, netTotal: netTotal };
    }

    function renderQuoteTotals() {
      var amounts = getCurrentQuoteAmounts();
      discountOutput.textContent =
        amounts.discountAmount > 0 ? '-' + formatFcfa(amounts.discountAmount) : formatFcfa(0);
      totalOutput.textContent = formatFcfa(amounts.netTotal);
    }

    discountToggle.addEventListener('change', function () {
      renderQuoteTotals();
      exportStatus.textContent = '';
    });

    exportButton.addEventListener('click', function () {
      var amounts = getCurrentQuoteAmounts();
      exportStatus.textContent =
        'Facture ' +
        QUOTE_NUMBER +
        ' prête en PDF · ' +
        formatFcfa(amounts.netTotal) +
        ' · Hors ligne';
    });

    renderQuoteTotals();
  }

  function initMarginSimulator() {
    var costInput = document.getElementById('margin-cost');
    var feesInput = document.getElementById('margin-fees');
    var marginPctInput = document.getElementById('margin-pct');
    var discountPctInput = document.getElementById('margin-discount');
    var sellingOutput = document.getElementById('margin-selling-price');
    var profitOutput = document.getElementById('margin-net-profit');
    var actualPctOutput = document.getElementById('margin-actual-pct');
    var lossAlert = document.getElementById('margin-loss-alert');

    if (
      !costInput ||
      !feesInput ||
      !marginPctInput ||
      !discountPctInput ||
      !sellingOutput ||
      !profitOutput ||
      !actualPctOutput ||
      !lossAlert
    ) {
      return;
    }

    function updateMarginSimulation() {
      var cost = clampNonNegativeNumber(costInput.value);
      var extraFees = clampNonNegativeNumber(feesInput.value);
      var marginPct = clampNonNegativeNumber(marginPctInput.value);
      var discountPct = clampNonNegativeNumber(discountPctInput.value, 100);

      var totalCost = Math.round(cost + extraFees);
      var baseSellingPrice = Math.round(totalCost * (1 + marginPct / 100));
      var finalSellingPrice = Math.round(baseSellingPrice * (1 - discountPct / 100));
      var netProfit = finalSellingPrice - totalCost;
      var actualMarginPct = totalCost > 0 ? Math.round((netProfit / totalCost) * 1000) / 10 : 0;

      sellingOutput.textContent = formatFcfa(finalSellingPrice);
      profitOutput.textContent = formatFcfa(netProfit);
      actualPctOutput.textContent = String(actualMarginPct).replace('.', ',') + ' %';
      lossAlert.hidden = netProfit >= 0;
    }

    [costInput, feesInput, marginPctInput, discountPctInput].forEach(function (input) {
      input.addEventListener('input', updateMarginSimulation);
    });

    updateMarginSimulation();
  }

  function pickUnbiasedIndex(maxExclusive) {
    if (maxExclusive <= 1) return 0;
    if (maxExclusive > 256) {
      throw new RangeError('maxExclusive must be <= 256');
    }
    if (!window.crypto || typeof window.crypto.getRandomValues !== 'function') {
      throw new Error('Web Crypto API unavailable');
    }
    var byteLimit = Math.floor(256 / maxExclusive) * maxExclusive;
    var sample = new Uint8Array(1);

    while (true) {
      window.crypto.getRandomValues(sample);
      if (sample[0] < byteLimit) {
        return sample[0] % maxExclusive;
      }
    }
  }

  function buildSecurePassword(length) {
    var chars = [];
    VAULT_SETS.forEach(function (charset) {
      chars.push(charset.charAt(pickUnbiasedIndex(charset.length)));
    });

    while (chars.length < length) {
      chars.push(VAULT_ALL_CHARS.charAt(pickUnbiasedIndex(VAULT_ALL_CHARS.length)));
    }

    for (var index = chars.length - 1; index > 0; index -= 1) {
      var swapIndex = pickUnbiasedIndex(index + 1);
      var currentChar = chars[index];
      chars[index] = chars[swapIndex];
      chars[swapIndex] = currentChar;
    }

    return chars.join('');
  }

  function initVaultSimulator() {
    var lengthButtons = Array.prototype.slice.call(
      document.querySelectorAll('[data-vault-length]')
    );
    var outputBox = document.getElementById('vault-password-output');
    var entropyBadge = document.getElementById('vault-entropy');
    var generateButton = document.getElementById('vault-generate-btn');
    var visibilityButton = document.getElementById('vault-visibility-btn');

    if (
      lengthButtons.length === 0 ||
      !outputBox ||
      !entropyBadge ||
      !generateButton ||
      !visibilityButton
    ) {
      return;
    }

    var selectedLength = DEFAULT_VAULT_LENGTH;
    var isPasswordVisible = false;
    var currentPassword = '';

    function renderVaultState() {
      var entropyBits = Math.round(selectedLength * Math.log2(VAULT_ALL_CHARS.length));
      entropyBadge.textContent = entropyBits + ' bits';
      outputBox.textContent = isPasswordVisible
        ? currentPassword
        : '\u2022'.repeat(selectedLength);
      visibilityButton.setAttribute('aria-pressed', String(isPasswordVisible));
      visibilityButton.textContent = isPasswordVisible ? 'Masquer' : 'Afficher';
    }

    function regeneratePassword() {
      try {
        currentPassword = buildSecurePassword(selectedLength);
        renderVaultState();
      } catch (_err) {
        entropyBadge.textContent = 'Indisponible';
        outputBox.textContent = 'Source aléatoire Web Crypto indisponible dans ce navigateur.';
      }
    }

    lengthButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var nextLength = Number(button.getAttribute('data-vault-length')) || DEFAULT_VAULT_LENGTH;
        selectedLength = nextLength;
        lengthButtons.forEach(function (otherButton) {
          otherButton.setAttribute('aria-pressed', String(otherButton === button));
        });
        regeneratePassword();
      });
    });

    generateButton.addEventListener('click', regeneratePassword);

    visibilityButton.addEventListener('click', function () {
      isPasswordVisible = !isPasswordVisible;
      renderVaultState();
    });

    regeneratePassword();
  }

  function initWorkshopFilters() {
    var filterButtons = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
    var rows = Array.prototype.slice.call(
      document.querySelectorAll('#workshop-index [data-category]')
    );
    var statusLabel = document.getElementById('modules-filter-status');

    if (filterButtons.length === 0 || rows.length === 0 || !statusLabel) return;

    function applyFilter(selectedCategory) {
      var visibleCount = 0;

      rows.forEach(function (row) {
        var matches =
          selectedCategory === 'all' ||
          row.getAttribute('data-category') === selectedCategory;
        row.hidden = !matches;
        row.classList.remove('is-filtered-in');
        if (matches) {
          visibleCount += 1;
          void row.offsetWidth;
          row.classList.add('is-filtered-in');
        }
      });

      filterButtons.forEach(function (button) {
        button.setAttribute(
          'aria-pressed',
          String(button.getAttribute('data-filter') === selectedCategory)
        );
      });

      statusLabel.textContent =
        visibleCount + (visibleCount > 1 ? ' outils affichés' : ' outil affiché');
    }

    filterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var category = button.getAttribute('data-filter') || 'all';
        applyFilter(category);
      });
    });
  }

  function initScrollMotion() {
    function syncHeaderScrollState() {
      var isScrolled = window.scrollY > 12;
      document.body.classList.toggle('is-scrolled', isScrolled);
    }

    syncHeaderScrollState();
    window.addEventListener('scroll', syncHeaderScrollState, { passive: true });

    var revealTargets = Array.prototype.slice.call(
      document.querySelectorAll('[data-reveal]')
    );
    if (revealTargets.length === 0) return;

    var prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver !== 'function') {
      revealTargets.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    document.documentElement.classList.add('has-motion');

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );

    revealTargets.forEach(function (el) {
      observer.observe(el);
    });
  }

  function bootstrap() {
    initScrollMotion();
    initCopyControls();
    initPhoneThemeToggle();
    initPhoneTabs();
    initQuoteSimulator();
    initMarginSimulator();
    initVaultSimulator();
    initWorkshopFilters();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
