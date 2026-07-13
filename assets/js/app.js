/**
 * ComeCome - Main Application JavaScript
 * ADHD-Friendly interactions with celebrations & warmth
 */

// Register service worker for PWA (force update on new version)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(reg => {
                // Check for updates every time the page loads
                reg.update();
            })
            .catch(err => console.log('Service Worker registration failed', err));
    });
}

// Theme switcher with manual toggle + system preference
function initTheme() {
    const saved = localStorage.getItem('comecome_theme');

    if (saved) {
        document.documentElement.setAttribute('data-theme', saved);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.setAttribute('data-theme', 'dark');
    }

    // Listen for system changes (only when no manual preference)
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        if (!localStorage.getItem('comecome_theme')) {
            document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
            updateThemeToggleIcon();
        }
    });

    // Initialize toggle buttons
    updateThemeToggleIcon();
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('comecome_theme', next);
    updateThemeToggleIcon();
}

function updateThemeToggleIcon() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.querySelectorAll('.theme-toggle').forEach(btn => {
        btn.textContent = isDark ? '\u{1F31E}' : '\u{1F31B}';
        btn.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    });
}

// Enhanced touch interactions for mobile
function initTouchInteractions() {
    // Use CSS touch-action instead of JS preventDefault to avoid
    // breaking scroll behavior. Only intercept form submit buttons.
    document.querySelectorAll('button[type="submit"]').forEach(btn => {
        btn.style.touchAction = 'manipulation';
    });
}

// Dialog polyfill for older browsers
function initDialogs() {
    if (!window.HTMLDialogElement) {
        console.warn('Dialog element not supported');
    }
}

/**
 * A27 privacy-note modal upgrade.
 * If the browser supports showModal(), remove the [open] attribute (which was
 * set in PHP for the no-JS fallback) and reopen as a native modal — giving us
 * a focus trap, Escape dismissal, top-layer stacking, and ::backdrop dimming.
 * Escape-dismiss is intentional (informational, not a gate): if the child
 * escapes without OK the ack is not recorded and the note reappears next visit.
 */
function initPrivacyNoteModal() {
    const dialog = document.getElementById('privacyNoteModal');
    if (!dialog || typeof dialog.showModal !== 'function') return;
    dialog.removeAttribute('open');
    dialog.showModal();
}

// Auto-save forms (for check-ins)
function initAutoSave() {
    const forms = document.querySelectorAll('[data-autosave]');
    forms.forEach(form => {
        const inputs = form.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('change', () => {
                const formData = new FormData(form);
                const key = 'autosave_' + form.id;
                const data = Object.fromEntries(formData);
                localStorage.setItem(key, JSON.stringify(data));
            });
        });

        // Restore on load
        const key = 'autosave_' + form.id;
        const saved = localStorage.getItem(key);
        if (saved) {
            const data = JSON.parse(saved);
            Object.keys(data).forEach(name => {
                const input = form.querySelector(`[name="${name}"]`);
                if (input) input.value = data[name];
            });
        }
    });
}

// Vibration feedback for important actions
function vibrate(pattern = 50) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // Respect accessibility
    if ('vibrate' in navigator) {
        navigator.vibrate(pattern);
    }
}

// ============================================================
// CONFETTI CELEBRATION SYSTEM
// Because logging food when you have no appetite is HEROIC
// ============================================================
function launchConfetti() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return; // Respect accessibility

    const container = document.createElement('div');
    container.className = 'confetti-container';
    container.setAttribute('aria-hidden', 'true');
    document.body.appendChild(container);

    const emojis = ['🎉', '🌟', '⭐', '✨', '💫', '🎊', '🥳', '💪', '🌈', '❤️', '🦋', '🎵'];
    const count = 40;

    for (let i = 0; i < count; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        piece.style.left = Math.random() * 100 + 'vw';
        piece.style.animationDelay = Math.random() * 0.8 + 's';
        piece.style.animationDuration = (1.5 + Math.random() * 2) + 's';
        piece.style.fontSize = (1 + Math.random() * 1.5) + 'rem';
        container.appendChild(piece);
    }

    // Clean up after animation
    setTimeout(() => container.remove(), 4000);
}

// ============================================================
// STREAK TRACKING
// Showing up is everything. Celebrate consistency.
// ============================================================
function getStreak() {
    const streakData = JSON.parse(localStorage.getItem('comecome_streak') || '{"count":0,"lastDate":""}');
    const today = new Date().toISOString().split('T')[0];

    if (streakData.lastDate === today) {
        return streakData.count;
    }

    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (streakData.lastDate === yesterday) {
        return streakData.count; // Will be incremented when they log
    }

    return 0; // Streak broken, but that's OK
}

function updateStreak() {
    const streakData = JSON.parse(localStorage.getItem('comecome_streak') || '{"count":0,"lastDate":""}');
    const today = new Date().toISOString().split('T')[0];

    if (streakData.lastDate === today) {
        return streakData.count; // Already counted today
    }

    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    let newCount;
    if (streakData.lastDate === yesterday) {
        newCount = streakData.count + 1;
    } else {
        newCount = 1; // Fresh start - and that's perfectly fine
    }

    localStorage.setItem('comecome_streak', JSON.stringify({ count: newCount, lastDate: today }));
    return newCount;
}

function getStreakEmoji(count) {
    if (count >= 30) return '🏆';
    if (count >= 14) return '🔥';
    if (count >= 7) return '🌟';
    if (count >= 3) return '⭐';
    return '✨';
}

// ============================================================
// STAGGERED FOOD CARD ANIMATIONS
// Each card pops in with a little delay - feels alive!
// ============================================================
function initFoodCardAnimations() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const cards = document.querySelectorAll('.food-card');
    cards.forEach((card, index) => {
        card.style.animationDelay = (index * 0.03) + 's';
        card.classList.add('card-pop-in');
    });

    // Also animate meal buttons
    const mealBtns = document.querySelectorAll('.meal-btn');
    mealBtns.forEach((btn, index) => {
        btn.style.animationDelay = (index * 0.08) + 's';
        btn.classList.add('card-pop-in');
    });

    // Animate face options in check-in
    const faceOptions = document.querySelectorAll('.face-option');
    faceOptions.forEach((opt, index) => {
        opt.style.animationDelay = (index * 0.1) + 's';
        opt.classList.add('card-pop-in');
    });

    // Animate user cards on login
    const userCards = document.querySelectorAll('.user-card');
    userCards.forEach((card, index) => {
        card.style.animationDelay = (index * 0.12) + 's';
        card.classList.add('card-pop-in');
    });
}

// ============================================================
// TIME-BASED GREETING HELPER
// ============================================================
function getTimeOfDay() {
    const hour = new Date().getHours();
    if (hour < 6) return 'night';
    if (hour < 12) return 'morning';
    if (hour < 18) return 'afternoon';
    return 'evening';
}

function getTimeGreetingEmoji() {
    const tod = getTimeOfDay();
    const emojis = {
        'night': '🌙',
        'morning': '🌅',
        'afternoon': '☀️',
        'evening': '🌆'
    };
    return emojis[tod] || '👋';
}

// ============================================================
// ENCOURAGING MESSAGES
// Rotate through kind words - because words matter
// ============================================================
function getRandomEncouragement(type) {
    // These are defined here as fallbacks; the PHP templates
    // will use translated versions from the i18n system
    const messages = {
        food: [
            "You're doing amazing!",
            "Every bite counts!",
            "You're taking care of yourself!",
            "That's wonderful!",
            "Your body says thank you!"
        ],
        checkin: [
            "Thanks for checking in!",
            "Your feelings matter!",
            "You're so brave for sharing!",
            "That took courage!",
            "You're doing great!"
        ],
        weight: [
            "Thanks for tracking!",
            "You're growing!",
            "Every number tells a story!",
            "You're doing awesome!",
            "Great job keeping track!"
        ]
    };
    const list = messages[type] || messages.food;
    return list[Math.floor(Math.random() * list.length)];
}

// ============================================================
// FACE SCALE INTERACTION ENHANCEMENT
// Make selecting mood/appetite feel more responsive
// ============================================================
function initFaceScaleInteractions() {
    document.querySelectorAll('.face-option').forEach(option => {
        option.addEventListener('click', function() {
            // Remove active from siblings
            const scale = this.closest('.face-scale');
            scale.querySelectorAll('.face-option').forEach(o => o.classList.remove('face-selected'));
            this.classList.add('face-selected');
            vibrate(30);
        });
    });
}

// ============================================================
// OFFLINE BANNER
// Gentle notification, not scary
// ============================================================
function initOfflineBanner() {
    window.addEventListener('offline', () => {
        let banner = document.getElementById('offlineBanner');
        if (!banner) {
            banner = document.createElement('div');
            banner.id = 'offlineBanner';
            banner.className = 'offline-banner';
            banner.innerHTML = '📡 You\'re offline - no worries, keep going!';
            document.body.prepend(banner);
        }
        banner.classList.add('visible');
    });

    window.addEventListener('online', () => {
        const banner = document.getElementById('offlineBanner');
        if (banner) {
            banner.classList.remove('visible');
            setTimeout(() => banner.remove(), 500);
        }
    });
}

// ============================================================
// ACCESSIBLE FORM ERROR UTILITIES
// Visible + aria-live announced + focused — fixes silent failures
// ============================================================

/**
 * On DOMContentLoaded, inject a shared aria-live error region at the top of
 * <main> (the page content), falling back to the first <form>. Prefer <main>
 * so the region is never placed inside a preceding overlay form (e.g. the A27
 * privacy-note modal, which is a top-level sibling before .child-interface).
 * Reuses .alert.alert-error.
 */
function initFormErrorRegion() {
    if (document.getElementById('ccFormError')) return; // already present
    const region = document.createElement('div');
    region.id = 'ccFormError';
    region.className = 'alert alert-error';
    region.setAttribute('role', 'alert');
    region.setAttribute('aria-live', 'assertive');
    region.hidden = true;

    const container = document.querySelector('main') || document.querySelector('form');
    if (container) {
        container.insertBefore(region, container.firstChild);
    }
}

/**
 * Show a localized error message in the aria-live region and move focus to focusEl.
 * @param {string} message - Localized error text to display.
 * @param {Element|null} focusEl - Element to focus (e.g. first radio in group).
 */
function reportFormError(message, focusEl) {
    const region = document.getElementById('ccFormError');
    if (region) {
        region.textContent = message;
        region.hidden = false;
    }
    if (focusEl) {
        focusEl.focus();
        focusEl.scrollIntoView({ block: 'center' });
    }
}

/**
 * Clear the shared form error region.
 */
function clearFormError() {
    const region = document.getElementById('ccFormError');
    if (region) {
        region.textContent = '';
        region.hidden = true;
    }
}

// ============================================================
// POLITE ARIA-LIVE STATUS REGION
// Screen-reader users perceive outcomes that are otherwise only
// visual (confetti, modal). role="status" + aria-live="polite"
// announces without interrupting.
// ============================================================

/**
 * On DOMContentLoaded, inject a shared polite aria-live status region.
 * sr-only keeps it visually hidden while remaining announced.
 */
function initStatusRegion() {
    if (document.getElementById('ccStatus')) return; // already present
    const region = document.createElement('div');
    region.id = 'ccStatus';
    region.className = 'sr-only';
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');

    const container = document.querySelector('main') || document.body;
    container.appendChild(region);
}

/**
 * Announce a status message via the polite aria-live region.
 * Clears first so repeated identical messages re-announce.
 * @param {string} message - Localized text to announce.
 */
function announceStatus(message) {
    const region = document.getElementById('ccStatus');
    if (!region) return;
    region.textContent = '';
    requestAnimationFrame(() => {
        region.textContent = message;
    });
}

/**
 * Find the first radio group (by name) that has no checked option.
 * @param {HTMLFormElement} form
 * @param {string[]} names - Radio group names to check in order.
 * @returns {{ name: string, el: Element }|null} First missing group, or null.
 */
function firstUncheckedRadioGroup(form, names) {
    for (const name of names) {
        if (!form.querySelector(`[name="${name}"]:checked`)) {
            return { name, el: form.querySelector(`[name="${name}"]`) };
        }
    }
    return null;
}

// ============================================================
// INIT EVERYTHING
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    initFormErrorRegion();
    initStatusRegion();
    initTheme();
    initTouchInteractions();
    initDialogs();
    initPrivacyNoteModal();
    initAutoSave();
    initFoodCardAnimations();
    initFaceScaleInteractions();
    initOfflineBanner();

    // Add success vibration to food logging
    document.querySelectorAll('.portion-btn').forEach(btn => {
        btn.addEventListener('click', () => vibrate([50, 100, 50]));
    });

    // Add the streak display if on child interface (only show for 2+ days)
    const streakDisplay = document.getElementById('streakDisplay');
    if (streakDisplay) {
        const count = getStreak();
        if (count >= 2) {
            streakDisplay.textContent = getStreakEmoji(count) + ' ' + count + 'd';
            streakDisplay.title = count + ' days in a row!';
            streakDisplay.style.display = 'inline-flex';
        }
    }

    // Initialize theme toggle buttons
    document.querySelectorAll('.theme-toggle').forEach(btn => {
        btn.addEventListener('click', toggleTheme);
    });
});

// Offline detection
window.addEventListener('online', () => {
    console.log('Back online');
});

window.addEventListener('offline', () => {
    console.log('Offline mode');
});
