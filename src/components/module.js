import { el } from '../dom.js';
import { renderBlocks } from '../render.js';
import { LinkList } from './links.js';

const layouts = {
    links: LinkList,
};

function Mood(meta) {
    return el('div', { class: 'mood-display' }, [
        meta.mood_label && el('div', { class: 'mood-label', text: `${meta.mood_label}:` }),
        el('div', { class: 'mood-text', text: meta.mood }),
    ]);
}

export function Module({ meta, blocks }, { onOpen }) {
    const render = layouts[meta.layout] || renderBlocks;
    return el('section', { class: 'module' }, [
        el('header', { class: 'module-header' }, [
            el('h2', { class: 'module-title', text: meta.title }),
            el('span', { class: 'module-status', 'aria-hidden': 'true', text: '[ACTIVE]' }),
        ]),
        el('div', { class: 'module-content' }, [
            meta.label && el('div', { class: 'section-divider', text: meta.label }),
            render(blocks),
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
