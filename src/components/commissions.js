import { el } from '../dom.js';
import { attachFrame } from '../hud/frame.js';
import { inline } from '../markdown.js';
import { renderBlocks } from '../render.js';

const notes = blocks => blocks
    .filter(block => block.type === 'paragraph' || block.type === 'quote')
    .map(block => el('p', { class: 'deal-note', html: inline(block.lines.join(' ')) }));

function splitPrices(blocks) {
    const isTitle = block => block.type === 'heading' && block.level === 2;
    const start = blocks.findIndex(isTitle);
    const end = blocks.findIndex((block, index) => index > start && isTitle(block));
    return {
        intro: blocks.slice(0, start),
        title: blocks[start].text,
        prices: blocks.slice(start + 1, end),
        rest: blocks.slice(end),
    };
}

function PriceTable(title, blocks) {
    const tiers = [];
    for (const block of blocks) {
        if (block.type === 'heading') tiers.push({ name: block.text, prices: new Map() });
        if (block.type === 'list') {
            block.items.forEach(({ text }) => {
                const split = text.lastIndexOf(':');
                tiers[tiers.length - 1].prices.set(text.slice(0, split), text.slice(split + 1).trim());
            });
        }
    }
    const sizes = [...new Set(tiers.flatMap(tier => [...tier.prices.keys()]))];
    return attachFrame(el('div', { class: 'prices' }, [
        el('table', {}, [
            el('caption', { text: title }),
            el('thead', {}, [el('tr', {}, [el('td'), ...sizes.map(size => el('th', { scope: 'col', text: size }))])]),
            el('tbody', {}, tiers.map(tier => el('tr', {}, [
                el('th', { scope: 'row', text: tier.name }),
                ...sizes.map(size => el('td', { text: tier.prices.get(size) || '–' })),
            ]))),
        ]),
        ...notes(blocks),
    ]), { flipX: true });
}

export function CommissionDialog({ meta, blocks }) {
    const { intro, title, prices, rest } = splitPrices(blocks);
    const dialog = el('dialog', { class: 'modal deal', 'aria-label': meta.title });
    dialog.append(el('div', { class: 'modal-window' }, [
        el('header', { class: 'modal-header' }, [
            el('h2', { class: 'modal-title', text: meta.title }),
            el('button', { class: 'close-btn', type: 'button', text: 'CLOSE', onclick: () => dialog.close() }),
        ]),
        el('div', { class: 'deal-body' }, [
            el('div', { class: 'deal-intro' }, [
                ...notes(intro),
                el('a', { class: 'deal-button', href: meta.button_url, target: '_blank', rel: 'noopener', text: meta.button }),
            ]),
            PriceTable(title, prices),
        ]),
        el('div', { class: 'modal-body' }, [renderBlocks(rest)]),
        meta.footer && el('footer', { class: 'system-footer' }, [
            el('div', { text: 'CONNECTION ESTABLISHED' }),
            el('div', { class: 'system-footer-code', text: meta.footer }),
        ]),
    ]));
    dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
    });
    return attachFrame(dialog, { shape: 'modal' });
}
