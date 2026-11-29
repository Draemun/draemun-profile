import { el } from '../dom.js';

export function MusicBar(meta) {
    if (!meta.music_url) return null;
    return el('a', { class: 'music-bar', href: meta.music_url, target: '_blank', rel: 'noopener' }, [
        el('span', { class: 'music-icon', 'aria-hidden': 'true' }, [el('i', { class: 'fas fa-compact-disc' })]),
        el('span', { class: 'music-label', text: 'NOW PLAYING' }),
        el('span', { class: 'music-text' }, [
            meta.music_artist && `${meta.music_artist} · `,
            el('em', { text: meta.music_title }),
        ]),
        el('span', { class: 'music-eq', 'aria-hidden': 'true' }, [1, 2, 3, 4].map(() => el('span'))),
    ]);
}

export function PageFooter(meta) {
    return el('footer', { class: 'page-footer' }, [
        el('span', { text: meta.footer_left }),
        el('span', { text: meta.footer_right }),
    ]);
}
