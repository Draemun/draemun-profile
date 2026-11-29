const ATTRS = /\s*\{([^}]*)\}\s*$/;
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function splitAttrs(text) {
    const match = text.match(ATTRS);
    return match ? [text.slice(0, match.index), match[1].trim()] : [text, ''];
}

export function escapeHtml(text) {
    return text.replace(/[&<>"']/g, char => ENTITIES[char]);
}

export function inline(text) {
    return escapeHtml(text)
        .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1" loading="lazy">')
        .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\n/g, '<br>');
}

export function parseFrontmatter(source) {
    const text = source.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
    const match = text.match(/^---\n([\s\S]*?)\n---\n?/);
    if (!match) return { meta: {}, body: text };
    const meta = {};
    for (const line of match[1].split('\n')) {
        const index = line.indexOf(':');
        if (index > 0) meta[line.slice(0, index).trim()] = line.slice(index + 1).trim();
    }
    return { meta, body: text.slice(match[0].length) };
}

export function parseBlocks(body) {
    const blocks = [];
    let paragraph = null;
    let list = null;
    let quote = null;
    const reset = () => { paragraph = list = quote = null; };

    for (const raw of body.split('\n')) {
        const line = raw.trimEnd();
        let match;
        if (!line.trim()) {
            reset();
        } else if (/^-{3,}$/.test(line.trim())) {
            reset();
            blocks.push({ type: 'break' });
        } else if ((match = line.match(/^(#{1,3})\s+(.*)$/))) {
            reset();
            const [text, attrs] = splitAttrs(match[2]);
            blocks.push({ type: 'heading', level: match[1].length, text, attrs });
        } else if ((match = line.match(/^[-*]\s+(.*)$/))) {
            paragraph = quote = null;
            if (!list) blocks.push(list = { type: 'list', items: [] });
            const [text, attrs] = splitAttrs(match[1]);
            list.items.push({ text, attrs });
        } else if (list && /^\s{2,}\S/.test(raw)) {
            list.items[list.items.length - 1].text += '\n' + line.trim();
        } else if ((match = line.match(/^>\s?(.*)$/))) {
            paragraph = list = null;
            if (!quote) blocks.push(quote = { type: 'quote', lines: [] });
            quote.lines.push(match[1]);
        } else {
            list = quote = null;
            if (!paragraph) blocks.push(paragraph = { type: 'paragraph', lines: [] });
            paragraph.lines.push(line.trim());
        }
    }
    return blocks;
}
