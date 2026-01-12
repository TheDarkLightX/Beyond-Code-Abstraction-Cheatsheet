/**
 * Theme Manager - Abstraction Cheatsheet
 * Handles dark/light mode toggle with system preference detection
 */

const ThemeManager = {
    storageKey: 'abstraction-theme',

    /**
     * Initialize theme from storage or system preference
     */
    init() {
        const savedTheme = localStorage.getItem(this.storageKey);
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

        const theme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
        this.setTheme(theme, false);

        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem(this.storageKey)) {
                this.setTheme(e.matches ? 'dark' : 'light', true);
            }
        });

        // Set up toggle button
        this.setupToggle();
    },

    /**
     * Set the theme
     * @param {string} theme - 'dark' or 'light'
     * @param {boolean} animate - Whether to animate the transition
     */
    setTheme(theme, animate = true) {
        if (animate) {
            document.body.classList.add('theme-transitioning');
            setTimeout(() => {
                document.body.classList.remove('theme-transitioning');
            }, 400);
        }

        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(this.storageKey, theme);

        // Update toggle button state
        this.updateToggleIcon(theme);
    },

    /**
     * Toggle between themes
     */
    toggle() {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        this.setTheme(next, true);
    },

    /**
     * Get current theme
     * @returns {string} Current theme
     */
    getCurrentTheme() {
        return document.documentElement.getAttribute('data-theme') || 'dark';
    },

    /**
     * Set up the toggle button
     */
    setupToggle() {
        const toggle = document.querySelector('.theme-toggle');
        if (toggle) {
            toggle.addEventListener('click', () => this.toggle());
        }
    },

    /**
     * Update toggle button icon based on current theme
     * @param {string} theme - Current theme
     */
    updateToggleIcon(theme) {
        const toggle = document.querySelector('.theme-toggle');
        if (!toggle) return;

        const sunIcon = toggle.querySelector('.theme-toggle__icon--sun');
        const moonIcon = toggle.querySelector('.theme-toggle__icon--moon');

        if (sunIcon && moonIcon) {
            sunIcon.style.display = theme === 'light' ? 'block' : 'none';
            moonIcon.style.display = theme === 'dark' ? 'block' : 'none';
        }
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThemeManager;
}
