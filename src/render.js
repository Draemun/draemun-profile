import { el } from './dom.js';
import { inline } from './markdown.js';

const IMAGE_ONLY = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;
const PRICE = /^(.+?):\s*([€$£]\s?\d.*)$/;

const withAttrs = (base, attrs) => [base, attrs].filter(Boolean).join(' ');

function Gallery(items) {
    return el('div', { class: 'gallery' }, items.map(item => {
        const [, alt, src] = item.text.match(IMAGE_ONLY);
        return el('figure', { class: 'gallery-item' }, [
            el('button', { class: 'gallery-thumb', type: 'button', 'aria-label': `Enlarge ${alt}` }, [
                el('img', { src, alt, loading: 'lazy', decoding: 'async' }),
            ]),
            el('figcaption', { class: 'gallery-caption', text: alt }),
        ]);
    }));
}

function ListItem(item) {
    const price = item.text.match(PRICE);
    if (price) {
        return el('li', { class: withAttrs('price-row', item.attrs) }, [
            el('span', { html: inline(price[1]) }),
            el('span', { class: 'price-leader', 'aria-hidden': 'true' }),
            el('span', { class: 'price', text: price[2] }),
        ]);
    }
    return el('li', { class: withAttrs('data-line', item.attrs), html: inline(item.text) });
}

function List({ items }) {
    if (items.every(item => IMAGE_ONLY.test(item.text))) return Gallery(items);
    const isPriceList = items.every(item => PRICE.test(item.text));
    return el('ul', { class: isPriceList ? 'price-list' : 'data-list' }, items.map(ListItem));
}

function Block(block) {
    switch (block.type) {
        case 'list': return List(block);
        case 'quote': return el('aside', { class: 'callout', html: inline(block.lines.join(' ')) });
        case 'paragraph': return el('p', { class: 'note', html: inline(block.lines.join(' ')) });
        default: return null;
    }
}

export function renderBlocks(blocks) {
    const root = document.createDocumentFragment();
    let section = root;
    let grid = null;
    let card = null;

    for (const block of blocks) {
        if (block.type === 'heading' && block.level <= 2) {
            section = el('section', { class: withAttrs('md-section', block.attrs) }, [
                el('h2', { class: 'section-title', html: inline(block.text) }),
            ]);
            root.append(section);
            grid = card = null;
        } else if (block.type === 'heading') {
            if (!grid) section.append(grid = el('div', { class: 'card-grid' }));
            card = el('article', { class: withAttrs('card', block.attrs) }, [
                el('h3', { class: 'card-title', html: inline(block.text) }),
            ]);
            grid.append(card);
        } else if (block.type === 'break') {
            grid = card = null;
        } else {
            const node = Block(block);
            if (node) (card || section).append(node);
        }
    }
    return root;
}
