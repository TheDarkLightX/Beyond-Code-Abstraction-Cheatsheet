/**
 * Main Application - Abstraction Cheatsheet
 * Content rendering and initialization
 */

// Content data structure parsed from markdown
const ContentData = {
    parts: [
        {
            id: 'part-1',
            number: 'I',
            title: 'Foundational Models of Computation',
            sections: [
                {
                    id: 'lambda-calculus', number: '1', title: 'Lambda Calculus',
                    coreIdea: 'Everything is a function. Data, control flow, recursion—all encoded as function application.',
                    notation: 'λx.body defines function, (f a) applies function'
                },
                {
                    id: 'turing-machines', number: '2', title: 'Turing Machines',
                    coreIdea: 'Computation as mechanical state transitions over tape symbols.',
                    notation: 'δ(state, symbol) → (new_state, write_symbol, direction)'
                },
                {
                    id: 'fsm', number: '3', title: 'Finite State Machines / Automata',
                    coreIdea: 'Computation with finite memory. Captures "modes" and "transitions."',
                    notation: '(States, Alphabet, δ, start, accept)'
                },
                {
                    id: 'regex-cfg', number: '3.5', title: 'Regular Expressions and Context-Free Structure',
                    coreIdea: 'Regex/FA: finite "mode memory". CFG/PDA: finite control + unbounded stack.',
                    notation: 'Regex ⇄ NFA ⇄ DFA, CFG ⇄ PDA'
                },
                {
                    id: 'primitive-recursion', number: '4', title: 'Recursive Function Theory',
                    coreIdea: 'Build functions from zero, successor, projection, composition, and primitive recursion.',
                    notation: 'Z = 0, S(n) = n+1, h = Pr[f, g]'
                }
            ]
        },
        {
            id: 'part-2',
            number: 'II',
            title: 'Semantic Frameworks',
            sections: [
                {
                    id: 'denotational', number: '5', title: 'Denotational Semantics',
                    coreIdea: 'Programs denote mathematical objects (typically functions). Meaning is compositional.',
                    notation: '⟦program⟧ : Environment → Value'
                },
                {
                    id: 'operational', number: '6', title: 'Operational Semantics (Small-Step)',
                    coreIdea: 'Meaning defined by reduction rules. How does the program step?',
                    notation: '⟨config⟩ → ⟨config′⟩'
                },
                {
                    id: 'hoare-logic', number: '7', title: 'Axiomatic Semantics (Hoare Logic)',
                    coreIdea: 'Meaning = what you can prove. Specify pre/post conditions.',
                    notation: '{P} C {Q}'
                },
                {
                    id: 'separation-logic', number: '8', title: 'Separation Logic',
                    coreIdea: 'Extend Hoare logic to reason about heap/pointers with "separating conjunction."',
                    notation: 'P * Q means "P and Q hold on disjoint memory regions"'
                }
            ]
        },
        {
            id: 'part-3',
            number: 'III',
            title: 'Type Theory and Logic',
            sections: [
                {
                    id: 'type-systems', number: '9', title: 'Type Systems',
                    coreIdea: 'Classify expressions by "what kind of thing" they compute. Prevent errors statically.',
                    notation: 'Γ ⊢ e : τ'
                },
                {
                    id: 'refinement-types', number: '9.5', title: 'Refinement Types, Dependent Types, and Effect Systems',
                    coreIdea: 'Types + predicates, types depending on values, tracking effects.',
                    notation: 'x : Int { x ≥ 0 }, Vec A n'
                },
                {
                    id: 'curry-howard', number: '10', title: 'Curry-Howard Correspondence',
                    coreIdea: 'Types are propositions, programs are proofs. Logic and computation unified.',
                    notation: 'A → B = function, A × B = pair, A + B = Either'
                },
                {
                    id: 'category-theory', number: '11', title: 'Category Theory for Programming',
                    coreIdea: 'Abstract over structure-preserving transformations. Functors, natural transformations, monads.',
                    notation: 'Functor F : C → D, Monad M'
                }
            ]
        },
        {
            id: 'part-4',
            number: 'IV',
            title: 'Concurrency and Process Algebras',
            sections: [
                {
                    id: 'process-algebra', number: '12', title: 'Process Algebra (CSP / CCS / π-calculus)',
                    coreIdea: 'Concurrent processes as algebraic terms. Composition, synchronization as operators.',
                    notation: 'P = a → Q | P □ Q | P ∥ Q'
                },
                {
                    id: 'behavioral-equiv', number: '12.5', title: 'Behavioral Equivalence',
                    coreIdea: 'Compare systems by observable behavior: trace equivalence, bisimulation.',
                    notation: 'Trace equivalence, Bisimulation'
                },
                {
                    id: 'petri-nets', number: '13', title: 'Petri Nets',
                    coreIdea: 'Concurrent systems as bipartite graphs. Places hold tokens, transitions fire.',
                    notation: '(P, T, F, M₀)'
                },
                {
                    id: 'temporal-logic', number: '14', title: 'Temporal Logic (LTL / CTL)',
                    coreIdea: 'Specify properties about time—what must/may eventually/always happen.',
                    notation: '□ (always), ◇ (eventually), ○ (next), U (until)'
                }
            ]
        },
        {
            id: 'part-5',
            number: 'V',
            title: 'Abstract Interpretation & Verification',
            sections: [
                {
                    id: 'abstract-interpretation', number: '15', title: 'Abstract Interpretation',
                    coreIdea: 'Sound approximation via Galois connections. Trade precision for decidability.',
                    notation: '(C, α, γ, A)'
                },
                {
                    id: 'model-checking', number: '16', title: 'Model Checking',
                    coreIdea: 'Exhaustively verify temporal properties on finite-state models.',
                    notation: 'M ⊨ φ'
                },
                {
                    id: 'sat-smt', number: '16.5', title: 'SAT/SMT Solving and Symbolic Execution',
                    coreIdea: 'Reduce program questions to constraint solving.',
                    notation: 'sat/SMT, path constraints'
                }
            ]
        },
        {
            id: 'part-6',
            number: 'VI',
            title: 'Data Abstraction',
            sections: [
                {
                    id: 'adts', number: '17', title: 'Abstract Data Types (ADTs)',
                    coreIdea: 'Data = signature + axioms. Hide representation.',
                    notation: 'ops + laws'
                },
                {
                    id: 'relational-algebra', number: '18', title: 'Relational Algebra',
                    coreIdea: 'Data as mathematical relations. Query = algebraic expression.',
                    notation: 'σ, π, ⋈, ∪'
                }
            ]
        },
        {
            id: 'part-7',
            number: 'VII',
            title: 'The Limits of Abstraction',
            sections: [
                {
                    id: 'fundamental-limits', number: '19', title: 'Fundamental Limits',
                    coreIdea: "Rice's Theorem, Gödel's Incompleteness, and the Abstraction-Precision tradeoff.",
                    notation: 'Undecidability, State Explosion'
                }
            ]
        }
    ],

    quickReference: [
        { abstraction: 'Lambda Calculus', insight: 'Everything is a function', notation: 'λx.e, (f x)' },
        { abstraction: 'Turing Machine', insight: 'Mechanical state changes', notation: 'δ(q,a)=(q′,b,D)' },
        { abstraction: 'FSM', insight: 'Modes + transitions', notation: '(Q, Σ, δ, q₀, F)' },
        { abstraction: 'PDA / CFG', insight: 'Stack enables nesting', notation: 'push/pop; S→...' },
        { abstraction: 'Primitive Recursion', insight: 'Build from base ops', notation: 'f = Pr[g, h]' },
        { abstraction: 'Denotational', insight: 'Programs = math objects', notation: '⟦P⟧ρ' },
        { abstraction: 'Operational', insight: 'Step-by-step reduction', notation: '⟨e,σ⟩ → ⟨e′,σ′⟩' },
        { abstraction: 'Hoare Logic', insight: 'Pre/post contracts', notation: '{P} C {Q}' },
        { abstraction: 'Separation Logic', insight: 'Disjoint heap regions', notation: 'P * Q' },
        { abstraction: 'Type Systems', insight: 'Classify by kind', notation: 'Γ ⊢ e : τ' },
        { abstraction: 'Curry-Howard', insight: 'Proofs = programs', notation: 'Types = propositions' },
        { abstraction: 'Category Theory', insight: 'Structure preservation', notation: 'Functor, Monad' },
        { abstraction: 'Process Algebra', insight: 'Concurrent composition', notation: 'P ∥ Q, P □ Q' },
        { abstraction: 'Petri Nets', insight: 'Token flow', notation: 'Places, transitions' },
        { abstraction: 'Temporal Logic', insight: 'Properties over time', notation: '□, ◇, U, AG, EF' },
        { abstraction: 'Abstract Interp.', insight: 'Sound approximation', notation: '(C, α, γ, A)' },
        { abstraction: 'Model Checking', insight: 'Exhaustive verification', notation: 'M ⊨ φ' },
        { abstraction: 'SAT/SMT', insight: 'Constraints as semantics', notation: 'sat/SMT' },
        { abstraction: 'ADT', insight: 'Signature + axioms', notation: 'ops + laws' },
        { abstraction: 'Relational Algebra', insight: 'Data as relations', notation: 'σ, π, ⋈, ∪' }
    ]
};

/**
 * Main Application Controller
 */
const App = {
    /**
     * Initialize the application
     */
    init() {
        // Wait for DOM
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.start());
        } else {
            this.start();
        }
    },

    /**
     * Start the application
     */
    start() {
        // Initialize modules
        ThemeManager.init();
        NavigationManager.init();
        DiagramEngine.init();

        // Setup scroll animations
        this.setupScrollAnimations();

        // Setup quick reference panel
        this.setupQuickReference();

        // Mark as loaded
        document.body.classList.add('loaded');
    },

    /**
     * Setup scroll-triggered animations
     */
    setupScrollAnimations() {
        // Intersection observer for fade-in animations
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');

                        // Add staggered animation to child cards
                        const cards = entry.target.querySelectorAll('.comparison-card, .concept-card, .code-block');
                        cards.forEach((card, index) => {
                            card.style.animationDelay = `${index * 100}ms`;
                            card.classList.add('animate-fade-in-up');
                        });
                    }
                });
            },
            { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
        );

        document.querySelectorAll('.animate-on-scroll').forEach(el => {
            observer.observe(el);
        });

        // Add hover effects to interactive elements
        this.setupHoverEffects();

        // Add entrance animation to header
        this.animateHeader();
    },

    /**
     * Setup hover effects for cards and buttons
     */
    setupHoverEffects() {
        // Add lift effect to comparison cards
        document.querySelectorAll('.comparison-card').forEach(card => {
            card.classList.add('hover-lift');
        });

        // Add glow effect to concept cards
        document.querySelectorAll('.concept-card').forEach(card => {
            card.classList.add('hover-glow');
        });

        // Add press effect to buttons
        document.querySelectorAll('.fsm-diagram__btn, .code-block__copy, .theme-toggle').forEach(btn => {
            btn.classList.add('press-effect');
        });
    },

    /**
     * Animate header on load
     */
    animateHeader() {
        const header = document.querySelector('.header');
        const sidebar = document.querySelector('.sidebar');

        if (header) {
            header.classList.add('animate-fade-in-down');
        }

        if (sidebar) {
            sidebar.classList.add('animate-fade-in-left');
        }
    },


    /**
     * Setup quick reference panel toggle
     */
    setupQuickReference() {
        const toggle = document.querySelector('.quick-ref__toggle');
        const panel = document.querySelector('.quick-ref__panel');
        const content = panel?.querySelector('.quick-ref__content');

        if (!toggle || !panel) return;

        // Populate the quick reference table
        if (content) {
            content.innerHTML = this.renderQuickReferenceTable();
        }

        toggle.addEventListener('click', () => {
            panel.classList.toggle('open');
            toggle.setAttribute('aria-expanded', panel.classList.contains('open'));
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.quick-ref')) {
                panel.classList.remove('open');
                toggle.setAttribute('aria-expanded', 'false');
            }
        });

        // Close on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && panel.classList.contains('open')) {
                panel.classList.remove('open');
                toggle.setAttribute('aria-expanded', 'false');
            }
        });
    },

    /**
     * Render the quick reference table
     * @returns {string} HTML string
     */
    renderQuickReferenceTable() {
        return `
      <table class="quick-ref__table">
        <thead>
          <tr>
            <th>Abstraction</th>
            <th>Key Insight</th>
            <th>Notation</th>
          </tr>
        </thead>
        <tbody>
          ${ContentData.quickReference.map(item => `
            <tr>
              <td>${item.abstraction}</td>
              <td>${item.insight}</td>
              <td><code>${item.notation}</code></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
    },

    /**
     * Generate navigation HTML
     * @returns {string} HTML string
     */
    generateNavigation() {
        return ContentData.parts.map(part => `
      <li class="nav-part" data-part="${part.id}">
        <div class="nav-part__header">
          <svg class="nav-part__icon" viewBox="0 0 16 16" fill="currentColor">
            <path d="M6 12l4-4-4-4" stroke="currentColor" stroke-width="2" fill="none"/>
          </svg>
          <span>Part ${part.number}: ${part.title}</span>
        </div>
        <ul class="nav-part__items">
          ${part.sections.map(section => `
            <li class="nav-item">
              <a href="#${section.id}" class="nav-item__link">
                <span class="nav-item__number">${section.number}</span>
                ${section.title}
              </a>
            </li>
          `).join('')}
        </ul>
      </li>
    `).join('');
    }
};

// Initialize app
App.init();

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { App, ContentData };
}
