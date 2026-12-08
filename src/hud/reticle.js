import { el, svg } from '../dom.js';

export function Reticle(label) {
    return el('div', { class: 'hud-widget' }, [
        el('div', { class: 'hud-dial' }, [
            svg('svg', { viewBox: '-60 -60 120 120', 'aria-hidden': 'true' }, [
                svg('g', { class: 'hud-spin' }, [
                    svg('circle', { class: 'hud-scale', r: 53, pathLength: 360 }),
                    svg('path', { class: 'hud-thick', d: 'M-41 -41A58 58 0 0 1 0 -58M41 41A58 58 0 0 1 0 58' }),
                ]),
                svg('g', { class: 'hud-spin hud-spin-reverse' }, [
                    svg('circle', { class: 'hud-thin', r: 36 }),
                    svg('path', { class: 'hud-thick', d: 'M36 0A36 36 0 0 1 18 31.2M-36 0A36 36 0 0 1 -18 -31.2' }),
                ]),
                svg('path', { class: 'hud-thin', d: 'M-46 0H-12M12 0H46M0 -46V-12M0 12V46' }),
                svg('path', { class: 'hud-bracket', d: 'M-16 -8V-16H-8M8 -16H16V-8M16 8V16H8M-8 16H-16V8' }),
                svg('circle', { class: 'hud-lock', r: 3 }),
            ]),
        ]),
        el('span', { class: 'hud-widget-label', text: label }),
    ]);
}
