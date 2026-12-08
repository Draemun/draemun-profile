import { el, svg } from '../dom.js';

const WIDTH = 600;
const STEP = 5;

function wavePath() {
    const period = Array.from({ length: WIDTH / STEP }, (_, index) => {
        const phase = index * STEP / WIDTH * Math.PI * 2;
        const burst = Math.abs(Math.sin(phase * 1.5)) ** 4;
        const sign = index % 2 ? 1 : -1;
        return sign * (2 + burst * 26 * (0.45 + Math.random() * 0.55));
    });
    return 'M' + [...period, ...period, period[0]]
        .map((y, index) => `${index * STEP} ${(32 + y).toFixed(1)}`).join('L');
}

export function Scope(label) {
    return el('div', { class: 'hud-scope' }, [
        el('span', { class: 'hud-scope-label', text: label }),
        el('div', { class: 'hud-scope-screen', 'aria-hidden': 'true' }, [
            svg('svg', { viewBox: `0 0 ${WIDTH * 2} 64`, preserveAspectRatio: 'none' }, [
                svg('path', { d: wavePath() }),
            ]),
        ]),
    ]);
}
