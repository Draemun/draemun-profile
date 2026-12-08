import { el, reducedMotion } from '../dom.js';
import { attachFrame } from '../hud/frame.js';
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
    return el('div', { class: 'hero-wrap' }, [
        el('section', { class: 'hero' }, [
            el('h1', { class: 'logo' }, [el('img', { src: meta.logo, alt: meta.name, width: 722, height: 563 })]),
            el('p', { class: 'hero-tagline', 'aria-label': meta.tagline }, [typed]),
        ]),
        attachFrame(el('div', { class: 'hud-divider', 'aria-hidden': 'true' }), { shape: 'divider' }),
        statusItems.length > 0 && StatusBar(statusItems),
    ]);
}
