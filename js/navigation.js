/**
 * Navigation Manager - Abstraction Cheatsheet
 * Handles sidebar navigation, scroll spy, search, and mobile menu
 */

const NavigationManager = {
    elements: {
        sidebar: null,
        overlay: null,
        menuToggle: null,
        searchInput: null,
        navItems: [],
        sections: []
    },

    activeSection: null,

    /**
     * Initialize navigation
     */
    init() {
        this.cacheElements();
        this.setupMobileMenu();
        this.setupSearch();
        this.setupScrollSpy();
        this.setupKeyboardNav();
        this.setupNavCollapse();
        this.setupProgressBar();
    },

    /**
     * Cache DOM elements for performance
     */
    cacheElements() {
        this.elements.sidebar = document.querySelector('.sidebar');
        this.elements.overlay = document.querySelector('.sidebar-overlay');
        this.elements.menuToggle = document.querySelector('.header__menu-toggle');
        this.elements.searchInput = document.querySelector('.sidebar__search-input');
        this.elements.navItems = document.querySelectorAll('.nav-item__link');
        this.elements.sections = document.querySelectorAll('.section');
    },

    /**
     * Setup mobile hamburger menu
     */
    setupMobileMenu() {
        const { menuToggle, sidebar, overlay } = this.elements;

        if (menuToggle) {
            menuToggle.addEventListener('click', () => this.toggleMobileMenu());
        }

        if (overlay) {
            overlay.addEventListener('click', () => this.closeMobileMenu());
        }

        // Close on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && sidebar?.classList.contains('open')) {
                this.closeMobileMenu();
            }
        });
    },

    /**
     * Toggle mobile menu
     */
    toggleMobileMenu() {
        const { sidebar, overlay } = this.elements;
        const isOpen = sidebar?.classList.contains('open');

        if (isOpen) {
            this.closeMobileMenu();
        } else {
            this.openMobileMenu();
        }
    },

    /**
     * Open mobile menu
     */
    openMobileMenu() {
        const { sidebar, overlay, menuToggle } = this.elements;
        sidebar?.classList.add('open');
        overlay?.classList.add('visible');
        menuToggle?.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    },

    /**
     * Close mobile menu
     */
    closeMobileMenu() {
        const { sidebar, overlay, menuToggle } = this.elements;
        sidebar?.classList.remove('open');
        overlay?.classList.remove('visible');
        menuToggle?.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    },

    /**
     * Setup search functionality
     */
    setupSearch() {
        const { searchInput, navItems } = this.elements;

        if (!searchInput) return;

        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            this.filterNavItems(query);
        });

        // Keyboard shortcut: / to focus search
        document.addEventListener('keydown', (e) => {
            if (e.key === '/' && document.activeElement !== searchInput) {
                e.preventDefault();
                searchInput.focus();
            }
        });
    },

    /**
     * Filter navigation items based on search query
     * @param {string} query - Search query
     */
    filterNavItems(query) {
        const navParts = document.querySelectorAll('.nav-part');

        if (!query) {
            // Show all items
            navParts.forEach(part => {
                part.style.display = '';
                part.querySelectorAll('.nav-item').forEach(item => {
                    item.style.display = '';
                });
            });
            return;
        }

        navParts.forEach(part => {
            const partTitle = part.querySelector('.nav-part__header')?.textContent.toLowerCase() || '';
            const items = part.querySelectorAll('.nav-item');
            let hasVisibleItems = partTitle.includes(query);

            items.forEach(item => {
                const text = item.textContent.toLowerCase();
                const matches = text.includes(query);
                item.style.display = matches ? '' : 'none';
                if (matches) hasVisibleItems = true;
            });

            part.style.display = hasVisibleItems ? '' : 'none';
        });
    },

    /**
     * Setup scroll spy to track current section
     */
    setupScrollSpy() {
        const { sections, navItems } = this.elements;

        if (!sections.length) return;

        const observerOptions = {
            root: null,
            rootMargin: '-20% 0px -60% 0px',
            threshold: 0
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.setActiveSection(entry.target.id);
                }
            });
        }, observerOptions);

        sections.forEach(section => observer.observe(section));
    },

    /**
     * Set active section in navigation
     * @param {string} sectionId - ID of the active section
     */
    setActiveSection(sectionId) {
        if (this.activeSection === sectionId) return;

        this.activeSection = sectionId;

        // Update nav items
        this.elements.navItems.forEach(item => {
            const href = item.getAttribute('href')?.replace('#', '');
            item.classList.toggle('active', href === sectionId);
        });

        // Scroll active nav item into view
        const activeNav = document.querySelector(`.nav-item__link[href="#${sectionId}"]`);
        if (activeNav) {
            activeNav.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    },

    /**
     * Setup keyboard navigation
     */
    setupKeyboardNav() {
        document.addEventListener('keydown', (e) => {
            const { sections } = this.elements;

            if (document.activeElement.tagName === 'INPUT') return;

            if (e.key === 'ArrowDown' && e.altKey) {
                e.preventDefault();
                this.navigateToNextSection();
            } else if (e.key === 'ArrowUp' && e.altKey) {
                e.preventDefault();
                this.navigateToPrevSection();
            }
        });
    },

    /**
     * Navigate to next section
     */
    navigateToNextSection() {
        const sections = Array.from(this.elements.sections);
        const currentIndex = sections.findIndex(s => s.id === this.activeSection);
        const nextSection = sections[currentIndex + 1];

        if (nextSection) {
            nextSection.scrollIntoView({ behavior: 'smooth' });
        }
    },

    /**
     * Navigate to previous section
     */
    navigateToPrevSection() {
        const sections = Array.from(this.elements.sections);
        const currentIndex = sections.findIndex(s => s.id === this.activeSection);
        const prevSection = sections[currentIndex - 1];

        if (prevSection) {
            prevSection.scrollIntoView({ behavior: 'smooth' });
        }
    },

    /**
     * Setup collapsible navigation parts
     */
    setupNavCollapse() {
        const partHeaders = document.querySelectorAll('.nav-part__header');

        partHeaders.forEach(header => {
            header.addEventListener('click', () => {
                const part = header.closest('.nav-part');
                part?.classList.toggle('collapsed');
            });
        });
    },

    /**
     * Setup scroll progress bar
     */
    setupProgressBar() {
        const progressFill = document.querySelector('.progress-bar__fill');

        if (!progressFill) return;

        const updateProgress = () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = (scrollTop / docHeight) * 100;
            progressFill.style.width = `${Math.min(100, Math.max(0, progress))}%`;
        };

        window.addEventListener('scroll', updateProgress, { passive: true });
        updateProgress();
    },

    /**
     * Scroll to a specific section
     * @param {string} sectionId - ID of section to scroll to
     */
    scrollToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
            this.closeMobileMenu();
        }
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NavigationManager;
}
