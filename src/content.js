import { parseBlocks, parseFrontmatter } from './markdown.js';

export async function loadContent(name) {
    const response = await fetch(`contents/${name}.md`, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`contents/${name}.md → ${response.status}`);
    const { meta, body } = parseFrontmatter(await response.text());
    return { name, meta, blocks: parseBlocks(body) };
}

export function listItems(blocks) {
    return blocks.filter(block => block.type === 'list').flatMap(block => block.items);
}
