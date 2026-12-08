import { el } from '../dom.js';
import { renderBlocks } from '../render.js';
import { GaugeBars, parseGauges } from '../hud/gauges.js';
import { LinkList } from './links.js';
import { Poster } from './poster.js';
import { TaskManager } from './tasks.js';

const layouts = {
    links: LinkList,
    tasks: TaskManager,
};

function Mood(meta) {
    return el('div', { class: 'mood-display' }, [
        meta.mood_label && el('div', { class: 'mood-label', text: `${meta.mood_label}:` }),
        el('div', { class: 'mood-text', text: meta.mood }),
    ]);
}

export function Module({ name, meta, blocks }, { onOpen }) {
    const render = layouts[meta.layout] || renderBlocks;
    const gauges = parseGauges(meta.gauges);
    return el('section', { class: `module module-${name}` }, [
        el('header', { class: 'module-header' }, [
            el('h2', { class: 'module-title', text: meta.title }),
            el('span', { class: 'module-status', 'aria-hidden': 'true', text: '[ACTIVE]' }),
        ]),
        meta.poster && Poster(meta),
        el('div', { class: 'module-content' }, [
            meta.label && el('div', { class: 'section-divider', text: meta.label }),
            render(blocks),
            gauges.length > 0 && GaugeBars(gauges),
            meta.mood && Mood(meta),
            meta.button && el('button', {
                class: 'neural-link',
                type: 'button',
                onclick: () => onOpen(meta.opens),
            }, [
                el('span', { class: 'neural-link-prompt', 'aria-hidden': 'true', text: '>' }),
                el('span', { class: 'neural-link-label', text: meta.button }),
                el('span', { class: 'neural-link-arrow', 'aria-hidden': 'true', text: '→' }),
            ]),
        ]),
    ]);
}
