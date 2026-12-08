import { el, reducedMotion } from '../dom.js';
import { RingGauge, parseGauges } from '../hud/gauges.js';
import { Reticle } from '../hud/reticle.js';
import { inline } from '../markdown.js';

function typewrite(node, text) {
    if (reducedMotion) {
        node.textContent = text;
        return;
    }
    let index = 0;
    const step = () => {
        node.textContent = text.slice(0, ++index);
        if (index < text.length) setTimeout(step, 40 + Math.random() * 40);
    };
    setTimeout(step, 500);
}

function StatusBar(items) {
    return el('div', { class: 'status-bar' }, items.map(item =>
        el('div', { class: 'status-item' }, [
            el('span', { class: 'status-dot', 'aria-hidden': 'true' }),
            el('span', { html: inline(item.text) }),
        ])));
}

export function Hero(meta, statusItems) {
    const typed = el('span', { class: 'hero-typed', 'aria-hidden': 'true' });
    typewrite(typed, `[ ${meta.tagline} ]`);
    const [gauge] = parseGauges(meta.gauge);
    return el('div', { class: 'hero-wrap' }, [
        el('section', { class: 'hero' }, [
            el('div', { class: 'hero-main' }, [
                el('h1', { class: 'glitch-title', 'data-text': meta.name, text: meta.name }),
                el('p', { class: 'hero-tagline', 'aria-label': meta.tagline }, [typed]),
            ]),
            gauge && RingGauge(gauge),
            meta.target && Reticle(meta.target),
        ]),
        el('div', { class: 'hud-hazard', 'aria-hidden': 'true' }),
        statusItems.length > 0 && StatusBar(statusItems),
    ]);
}
