import { el } from '../dom.js';
import { listItems } from '../content.js';

const LINK = /^\[([^\]]+)\]\(([^)\s]+)\)\s*[—–-]?\s*(.*)$/;

function LinkNode({ text, attrs }) {
    const match = text.match(LINK);
    if (!match) return null;
    const [, title, href, description] = match;
    return el('li', {}, [
        el('a', { class: 'link-node', href, target: '_blank', rel: 'noopener' }, [
            el('span', { class: 'link-icon', 'aria-hidden': 'true' }, [
                el('i', { class: attrs || 'fa-solid fa-link' }),
            ]),
            el('span', { class: 'link-body' }, [
                el('span', { class: 'link-title', text: title }),
                description && el('span', { class: 'link-desc', text: description }),
            ]),
            el('span', { class: 'link-arrow', 'aria-hidden': 'true', text: '→' }),
        ]),
    ]);
}

export function LinkList(blocks) {
    return el('ul', { class: 'link-list' }, listItems(blocks).map(LinkNode));
}
