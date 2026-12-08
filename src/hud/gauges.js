import { el, svg } from '../dom.js';

const SEGMENTS = 24;

export function parseGauges(value) {
    return (value || '').split(',').flatMap(part => {
        const match = part.trim().match(/^(.+?)\s+(\d+)$/);
        return match ? [{ label: match[1], value: Math.min(100, Number(match[2])) }] : [];
    });
}

export function GaugeBars(gauges) {
    return el('dl', { class: 'hud-gauges' }, gauges.map(({ label, value }) =>
        el('div', { class: 'hud-gauge' }, [
            el('dt', { text: label }),
            el('dd', {}, [
                el('span', { class: 'hud-gauge-track', 'aria-hidden': 'true' }, [
                    el('span', { class: 'hud-gauge-fill', style: `--level:${value}%` }),
                ]),
                el('span', { class: 'hud-gauge-value', text: `${value}%` }),
            ]),
        ])));
}

export function RingGauge({ label, value }) {
    const lit = Math.round(value / 100 * SEGMENTS);
    const segments = Array.from({ length: SEGMENTS }, (_, index) => svg('path', {
        class: index < lit ? 'hud-ring-on' : 'hud-ring-off',
        d: 'M0 -50V-38',
        transform: `rotate(${index * 360 / SEGMENTS})`,
    }));
    return el('div', { class: 'hud-widget' }, [
        el('div', { class: 'hud-dial' }, [
            svg('svg', { viewBox: '-60 -60 120 120', 'aria-hidden': 'true' }, [
                ...segments,
                svg('circle', { class: 'hud-thin', r: 31 }),
                svg('path', { class: 'hud-thick', d: 'M-57 -14A58.7 58.7 0 0 1 -14 -57M57 14A58.7 58.7 0 0 1 14 57' }),
            ]),
            el('span', { class: 'hud-dial-value', text: value }),
        ]),
        el('span', { class: 'hud-widget-label', text: label }),
    ]);
}
