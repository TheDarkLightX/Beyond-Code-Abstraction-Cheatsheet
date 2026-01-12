/**
 * Diagram Engine - Abstraction Cheatsheet
 * Interactive FSM, Petri Net, and Turing Machine visualizations
 */

const DiagramEngine = {
    /**
     * Initialize all diagrams on the page
     */
    init() {
        this.initFSMDiagrams();
        this.initPetriNets();
        this.initTuringMachines();
        this.initCodeCopy();
    },

    // ============================================
    // FSM SIMULATOR
    // ============================================

    fsmInstances: new Map(),

    /**
     * Initialize all FSM diagrams
     */
    initFSMDiagrams() {
        document.querySelectorAll('.fsm-diagram').forEach(container => {
            const config = JSON.parse(container.dataset.config || '{}');
            this.createFSM(container, config);
        });
    },

    /**
     * Create an FSM visualization
     * @param {HTMLElement} container - Container element
     * @param {Object} config - FSM configuration
     */
    createFSM(container, config) {
        const id = container.id || `fsm-${Date.now()}`;
        container.id = id;

        const fsm = {
            states: config.states || [],
            transitions: config.transitions || [],
            currentState: config.initial || config.states?.[0]?.id,
            initial: config.initial || config.states?.[0]?.id,
            accepting: config.accepting || []
        };

        this.fsmInstances.set(id, fsm);
        this.renderFSM(container, fsm);
        this.setupFSMControls(container, id);
    },

    /**
     * Render FSM as SVG
     * @param {HTMLElement} container - Container element
     * @param {Object} fsm - FSM data
     */
    renderFSM(container, fsm) {
        const canvas = container.querySelector('.fsm-diagram__canvas');
        if (!canvas) return;

        const width = canvas.clientWidth || 600;
        const height = 250;

        let svg = `
      <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="7" 
                  refX="9" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="var(--border-default)"/>
          </marker>
          <marker id="arrowhead-active" markerWidth="10" markerHeight="7" 
                  refX="9" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="var(--accent-blue)"/>
          </marker>
        </defs>
    `;

        // Calculate positions
        const stateRadius = 35;
        const spacing = width / (fsm.states.length + 1);

        fsm.states.forEach((state, i) => {
            state.x = spacing * (i + 1);
            state.y = height / 2;
        });

        // Draw transitions
        fsm.transitions.forEach(trans => {
            const from = fsm.states.find(s => s.id === trans.from);
            const to = fsm.states.find(s => s.id === trans.to);

            if (!from || !to) return;

            if (from.id === to.id) {
                // Self-loop
                svg += this.drawSelfLoop(from, trans.label, stateRadius);
            } else {
                svg += this.drawTransition(from, to, trans.label, stateRadius);
            }
        });

        // Draw states
        fsm.states.forEach(state => {
            const isActive = state.id === fsm.currentState;
            const isAccepting = fsm.accepting.includes(state.id);

            svg += `
        <g class="fsm-state ${isActive ? 'active' : ''} ${isAccepting ? 'accepting' : ''}"
           data-state="${state.id}">
          <circle class="fsm-state__circle" cx="${state.x}" cy="${state.y}" r="${stateRadius}"/>
          ${isAccepting ? `<circle class="fsm-state__inner-circle" cx="${state.x}" cy="${state.y}" r="${stateRadius - 6}"/>` : ''}
          <text class="fsm-state__label" x="${state.x}" y="${state.y}">${state.label || state.id}</text>
        </g>
      `;
        });

        // Initial arrow
        const initial = fsm.states.find(s => s.id === fsm.initial);
        if (initial) {
            svg += `
        <path d="M ${initial.x - stateRadius - 30} ${initial.y} L ${initial.x - stateRadius - 5} ${initial.y}"
              stroke="var(--border-default)" stroke-width="2" marker-end="url(#arrowhead)"/>
      `;
        }

        svg += '</svg>';
        canvas.innerHTML = svg;
    },

    /**
     * Draw a transition arrow between states
     */
    drawTransition(from, to, label, radius) {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        const startX = from.x + (dx / dist) * radius;
        const startY = from.y + (dy / dist) * radius;
        const endX = to.x - (dx / dist) * (radius + 5);
        const endY = to.y - (dy / dist) * (radius + 5);

        const midX = (startX + endX) / 2;
        const midY = (startY + endY) / 2 - 20;

        return `
      <g class="fsm-transition" data-from="${from.id}" data-to="${to.id}">
        <path class="fsm-transition__path" 
              d="M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}"
              marker-end="url(#arrowhead)"/>
        <text class="fsm-transition__label" x="${midX}" y="${midY - 5}">${label || ''}</text>
      </g>
    `;
    },

    /**
     * Draw a self-loop arrow
     */
    drawSelfLoop(state, label, radius) {
        const x = state.x;
        const y = state.y - radius;

        return `
      <g class="fsm-transition self-loop" data-from="${state.id}" data-to="${state.id}">
        <path class="fsm-transition__path"
              d="M ${x - 15} ${y} C ${x - 30} ${y - 50} ${x + 30} ${y - 50} ${x + 15} ${y}"
              marker-end="url(#arrowhead)"/>
        <text class="fsm-transition__label" x="${x}" y="${y - 45}">${label || ''}</text>
      </g>
    `;
    },

    /**
     * Setup FSM interactive controls
     */
    setupFSMControls(container, id) {
        const fsm = this.fsmInstances.get(id);
        if (!fsm) return;

        // Reset button
        container.querySelector('.fsm-diagram__btn--reset')?.addEventListener('click', () => {
            fsm.currentState = fsm.initial;
            this.renderFSM(container, fsm);
        });

        // Step button - advance to next state
        container.querySelector('.fsm-diagram__btn--step')?.addEventListener('click', () => {
            this.stepToNextState(container, id);
        });

        // Input simulation buttons
        container.querySelectorAll('.fsm-diagram__input-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const input = btn.dataset.input;
                this.stepFSM(container, id, input);
            });
        });

        // Click on state to see available transitions, click on transition to take it
        container.addEventListener('click', (e) => {
            // Check if clicked on a state
            const state = e.target.closest('.fsm-state');
            if (state) {
                const stateId = state.dataset.state;
                // If clicking on current state, advance to next available state
                if (stateId === fsm.currentState) {
                    this.stepToNextState(container, id);
                }
                return;
            }

            // Check if clicked on a transition
            const trans = e.target.closest('.fsm-transition');
            if (trans) {
                const from = trans.dataset.from;
                if (from === fsm.currentState) {
                    const to = trans.dataset.to;
                    this.animateFSMTransition(container, id, from, to);
                }
            }
        });
    },

    /**
     * Step to the next available state
     */
    stepToNextState(container, id) {
        const fsm = this.fsmInstances.get(id);
        if (!fsm) return;

        // Find first available transition from current state
        const nextTrans = fsm.transitions.find(t => t.from === fsm.currentState);
        if (nextTrans) {
            this.animateFSMTransition(container, id, fsm.currentState, nextTrans.to);
        }
    },

    /**
     * Step FSM with input
     */
    stepFSM(container, id, input) {
        const fsm = this.fsmInstances.get(id);
        if (!fsm) return;

        const transition = fsm.transitions.find(t =>
            t.from === fsm.currentState && t.label === input
        );

        if (transition) {
            this.animateFSMTransition(container, id, fsm.currentState, transition.to);
        }
    },

    /**
     * Animate FSM state transition
     */
    animateFSMTransition(container, id, from, to) {
        const fsm = this.fsmInstances.get(id);
        if (!fsm) return;

        // Highlight transition
        const transPath = container.querySelector(`.fsm-transition[data-from="${from}"][data-to="${to}"]`);
        transPath?.classList.add('active', 'animating');

        setTimeout(() => {
            fsm.currentState = to;
            this.renderFSM(container, fsm);
        }, 500);
    },

    // ============================================
    // PETRI NET SIMULATOR
    // ============================================

    petriInstances: new Map(),

    /**
     * Initialize all Petri Net diagrams
     */
    initPetriNets() {
        document.querySelectorAll('.petri-net').forEach(container => {
            const config = JSON.parse(container.dataset.config || '{}');
            this.createPetriNet(container, config);
        });
    },

    /**
     * Create a Petri Net visualization
     */
    createPetriNet(container, config) {
        const id = container.id || `petri-${Date.now()}`;
        container.id = id;

        const net = {
            places: config.places || [],
            transitions: config.transitions || [],
            arcs: config.arcs || [],
            marking: config.initialMarking || {}
        };

        this.petriInstances.set(id, net);
        this.renderPetriNet(container, net);
        this.setupPetriNetControls(container, id);
    },

    /**
     * Render Petri Net as SVG
     */
    renderPetriNet(container, net) {
        const canvas = container.querySelector('.petri-net__canvas');
        if (!canvas) return;

        const width = canvas.clientWidth || 600;
        const height = 300;

        let svg = `
      <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
        <defs>
          <marker id="petri-arrow" markerWidth="8" markerHeight="6" 
                  refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--border-default)"/>
          </marker>
        </defs>
    `;

        // Draw arcs
        net.arcs.forEach(arc => {
            const from = net.places.find(p => p.id === arc.from) || net.transitions.find(t => t.id === arc.from);
            const to = net.places.find(p => p.id === arc.to) || net.transitions.find(t => t.id === arc.to);

            if (from && to) {
                svg += `
          <path class="petri-net__arc" 
                d="M ${from.x} ${from.y} L ${to.x} ${to.y}"
                marker-end="url(#petri-arrow)"/>
        `;
            }
        });

        // Draw places
        net.places.forEach(place => {
            const tokens = net.marking[place.id] || 0;
            svg += `
        <g class="petri-net__place" data-place="${place.id}">
          <circle class="petri-net__place-circle" cx="${place.x}" cy="${place.y}" r="25"/>
          <text class="petri-net__place-label" x="${place.x}" y="${place.y + 40}">${place.label || place.id}</text>
          ${this.renderTokens(place.x, place.y, tokens)}
        </g>
      `;
        });

        // Draw transitions
        net.transitions.forEach(trans => {
            const enabled = this.isTransitionEnabled(net, trans.id);
            svg += `
        <g class="petri-net__transition ${enabled ? 'enabled' : ''}" data-transition="${trans.id}">
          <rect class="petri-net__transition-rect" 
                x="${trans.x - 8}" y="${trans.y - 25}" width="16" height="50"/>
          <text class="petri-net__transition-label" x="${trans.x}" y="${trans.y + 40}">${trans.label || trans.id}</text>
        </g>
      `;
        });

        svg += '</svg>';
        canvas.innerHTML = svg;
    },

    /**
     * Render tokens in a place
     */
    renderTokens(x, y, count) {
        if (count === 0) return '';
        if (count === 1) {
            return `<circle class="petri-net__token" cx="${x}" cy="${y}" r="6"/>`;
        }
        if (count <= 4) {
            const positions = [
                [-8, -8], [8, -8], [-8, 8], [8, 8]
            ];
            return positions.slice(0, count).map(([dx, dy]) =>
                `<circle class="petri-net__token" cx="${x + dx}" cy="${y + dy}" r="5"/>`
            ).join('');
        }
        // More than 4: show number
        return `
      <circle class="petri-net__token" cx="${x}" cy="${y}" r="12"/>
      <text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" 
            fill="white" font-size="11" font-weight="600">${count}</text>
    `;
    },

    /**
     * Check if a transition is enabled
     */
    isTransitionEnabled(net, transId) {
        const inputArcs = net.arcs.filter(a => a.to === transId);
        return inputArcs.every(arc => {
            const tokens = net.marking[arc.from] || 0;
            return tokens >= (arc.weight || 1);
        });
    },

    /**
     * Fire a transition
     */
    fireTransition(container, id, transId) {
        const net = this.petriInstances.get(id);
        if (!net || !this.isTransitionEnabled(net, transId)) return;

        // Consume tokens
        net.arcs.filter(a => a.to === transId).forEach(arc => {
            net.marking[arc.from] = (net.marking[arc.from] || 0) - (arc.weight || 1);
        });

        // Produce tokens
        net.arcs.filter(a => a.from === transId).forEach(arc => {
            net.marking[arc.to] = (net.marking[arc.to] || 0) + (arc.weight || 1);
        });

        this.renderPetriNet(container, net);
    },

    /**
     * Setup Petri Net controls
     */
    setupPetriNetControls(container, id) {
        container.addEventListener('click', (e) => {
            const trans = e.target.closest('.petri-net__transition.enabled');
            if (trans) {
                this.fireTransition(container, id, trans.dataset.transition);
            }
        });
    },

    // ============================================
    // TURING MACHINE SIMULATOR
    // ============================================

    tmInstances: new Map(),

    /**
     * Initialize all Turing Machine diagrams
     */
    initTuringMachines() {
        document.querySelectorAll('.tm-diagram').forEach(container => {
            const config = JSON.parse(container.dataset.config || '{}');
            this.createTuringMachine(container, config);
        });
    },

    /**
     * Create a Turing Machine visualization
     */
    createTuringMachine(container, config) {
        const id = container.id || `tm-${Date.now()}`;
        container.id = id;

        const tm = {
            tape: config.tape || ['□'],
            head: config.head || 0,
            state: config.initial || 'q0',
            transitions: config.transitions || {},
            halted: false
        };

        this.tmInstances.set(id, tm);
        this.renderTuringMachine(container, tm);
    },

    /**
     * Render Turing Machine tape
     */
    renderTuringMachine(container, tm) {
        const canvas = container.querySelector('.tm-diagram__tape');
        if (!canvas) return;

        const cellWidth = 40;
        const displayCells = 11;
        const centerIndex = Math.floor(displayCells / 2);

        let html = '<div class="tm-tape">';

        for (let i = 0; i < displayCells; i++) {
            const tapeIndex = tm.head - centerIndex + i;
            const symbol = tm.tape[tapeIndex] || '□';
            const isCurrent = i === centerIndex;

            html += `
        <div class="tm-cell ${isCurrent ? 'current' : ''}" data-index="${tapeIndex}">
          ${symbol}
        </div>
      `;
        }

        html += '</div>';
        html += `
      <div class="tm-head">▲</div>
      <div class="tm-state">State: <strong>${tm.state}</strong></div>
    `;

        canvas.innerHTML = html;
    },

    /**
     * Step Turing Machine
     */
    stepTuringMachine(container, id) {
        const tm = this.tmInstances.get(id);
        if (!tm || tm.halted) return;

        const currentSymbol = tm.tape[tm.head] || '□';
        const key = `${tm.state},${currentSymbol}`;
        const transition = tm.transitions[key];

        if (!transition) {
            tm.halted = true;
            container.classList.add('halted');
            return;
        }

        // Apply transition
        const [newState, writeSymbol, direction] = transition;

        // Ensure tape is long enough
        while (tm.head >= tm.tape.length) tm.tape.push('□');
        while (tm.head < 0) { tm.tape.unshift('□'); tm.head++; }

        tm.tape[tm.head] = writeSymbol;
        tm.state = newState;
        tm.head += direction === 'R' ? 1 : -1;

        this.renderTuringMachine(container, tm);
    },

    // ============================================
    // CODE COPY FUNCTIONALITY
    // ============================================

    /**
     * Initialize code copy buttons
     */
    initCodeCopy() {
        document.querySelectorAll('.code-block__copy').forEach(btn => {
            btn.addEventListener('click', async () => {
                const codeBlock = btn.closest('.code-block');
                const code = codeBlock?.querySelector('code')?.textContent;

                if (!code) return;

                try {
                    await navigator.clipboard.writeText(code);
                    btn.classList.add('copied');
                    btn.textContent = 'Copied!';

                    setTimeout(() => {
                        btn.classList.remove('copied');
                        btn.textContent = 'Copy';
                    }, 2000);
                } catch (err) {
                    console.error('Failed to copy:', err);
                }
            });
        });
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DiagramEngine;
}
