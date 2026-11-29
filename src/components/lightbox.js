import { el } from '../dom.js';

export function Lightbox() {
    let items = [];
    let index = 0;

    const image = el('img', { class: 'zoom-image', alt: '' });
    const caption = el('figcaption', { class: 'zoom-caption' });
    const counter = el('span', { class: 'zoom-counter' });

    const show = next => {
        index = (next + items.length) % items.length;
        const source = items[index];
        image.src = source.currentSrc || source.src;
        image.alt = source.alt;
        caption.textContent = source.alt;
        counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    };

    const navButton = (direction, label, symbol) => el('button', {
        class: `zoom-nav zoom-${direction}`,
        type: 'button',
        'aria-label': label,
        text: symbol,
        onclick: () => show(index + (direction === 'next' ? 1 : -1)),
    });

    const dialog = el('dialog', { class: 'zoom', 'aria-label': 'Artwork viewer' }, [
        el('button', { class: 'zoom-close', type: 'button', text: 'CLOSE', onclick: () => dialog.close() }),
        navButton('prev', 'Previous image', '‹'),
        el('figure', { class: 'zoom-figure' }, [image, el('div', { class: 'zoom-meta' }, [caption, counter])]),
        navButton('next', 'Next image', '›'),
    ]);

    dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft') show(index - 1);
        if (event.key === 'ArrowRight') show(index + 1);
    });
    dialog.addEventListener('close', () => image.removeAttribute('src'));

    document.addEventListener('click', event => {
        const thumb = event.target.closest('.gallery-thumb');
        if (!thumb) return;
        items = [...thumb.closest('.gallery').querySelectorAll('.gallery-thumb img')];
        show(items.indexOf(thumb.querySelector('img')));
        dialog.showModal();
    });

    return dialog;
}
