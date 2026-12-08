import { el } from '../dom.js';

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
