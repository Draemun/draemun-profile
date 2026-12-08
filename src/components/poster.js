import { el, reducedMotion } from '../dom.js';

const STORAGE_KEY = 'pear-praises';

const splitLines = value => (value || '').split(' / ').filter(Boolean);

function loadCount() {
    try {
        return Number(localStorage.getItem(STORAGE_KEY)) || 0;
    } catch {
        return 0;
    }
}

function saveCount(count) {
    try {
        localStorage.setItem(STORAGE_KEY, count);
    } catch {
        return;
    }
}

export function Poster(meta) {
    const greeting = splitLines(meta.poster_says);
    const thanks = splitLines(meta.poster_thanks);
    const art = el('img', { src: meta.poster_art, alt: meta.poster_alt });
    const bubble = el('div', { class: 'poster-bubble', 'aria-live': 'polite' });
    const counter = el('span', { class: 'poster-count' });
    const box = el('div', { class: 'poster-box' }, [bubble, art]);
    let count = loadCount();
    let next = 0;
    let timer;

    const say = lines => bubble.replaceChildren(...lines.map(line => el('p', { text: line })));
    const showCount = () => { counter.textContent = count > 0 ? `x${count}` : ''; };

    const celebrate = () => {
        if (reducedMotion) return;
        art.animate([
            { transform: 'none' },
            { transform: 'scale(1.12, 0.84)', offset: 0.2 },
            { transform: 'translateY(-9%) scale(0.95, 1.05) rotate(6deg)', offset: 0.5 },
            { transform: 'scale(1.1, 0.88)', offset: 0.8 },
            { transform: 'none' },
        ], { duration: 550, easing: 'ease-out' });
        const plus = el('span', { class: 'poster-plus', 'aria-hidden': 'true', text: '+1' });
        plus.style.right = `${6 + Math.random() * 26}%`;
        plus.addEventListener('animationend', () => plus.remove());
        box.append(plus);
    };

    const praise = () => {
        count += 1;
        saveCount(count);
        showCount();
        celebrate();
        if (thanks.length === 0) return;
        say([thanks[next]]);
        next = (next + 1) % thanks.length;
        clearTimeout(timer);
        timer = setTimeout(() => say(greeting), 6000);
    };

    say(greeting);
    showCount();

    return el('div', { class: 'poster' }, [
        el('div', { class: 'poster-stage' }, [
            el('img', { src: meta.poster, alt: '', width: 1000, height: 800 }),
            box,
        ]),
        meta.poster_button && el('button', { class: 'poster-button', type: 'button', onclick: praise }, [
            el('span', { text: meta.poster_button }),
            counter,
        ]),
    ]);
}
