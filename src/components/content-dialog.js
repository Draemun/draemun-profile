import { el } from '../dom.js';
import { attachFrame } from '../hud/frame.js';
import { renderBlocks } from '../render.js';

export function ContentDialog({ meta, blocks }) {
    const dialog = el('dialog', { class: 'modal', 'aria-label': meta.title });
    dialog.append(el('div', { class: 'modal-window' }, [
        el('header', { class: 'modal-header' }, [
            el('h2', { class: 'modal-title', text: meta.title }),
            el('button', { class: 'close-btn', type: 'button', text: 'CLOSE', onclick: () => dialog.close() }),
        ]),
        el('div', { class: 'modal-body' }, [renderBlocks(blocks)]),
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
