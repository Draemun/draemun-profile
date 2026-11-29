import { el } from '../dom.js';

const WORDS = [
    'エラー', 'ERROR', '警告', 'BREACH', 'システム異常', '0x4F4',
    'ウイルス', 'CORRUPT', '危険', 'FAIL', 'バグ', '404',
    'ハッキング', 'DENIED', '不正', 'NULL', 'クラッシュ', 'VOID',
];

function spawn() {
    const node = el('div', {
        class: 'glitch-text',
        'aria-hidden': 'true',
        text: WORDS[Math.floor(Math.random() * WORDS.length)],
    });
    node.style.left = `${Math.random() * (window.innerWidth - 120)}px`;
    node.style.top = `${Math.random() * (window.innerHeight - 40)}px`;
    node.addEventListener('animationend', () => node.remove());
    document.body.append(node);
}

export function startGlitches() {
    const loop = () => {
        if (!document.hidden) spawn();
        setTimeout(loop, 2500 + Math.random() * 4500);
    };
    setTimeout(loop, 1500);
}
