import { el, reducedMotion } from '../dom.js';

const STORAGE_KEY = 'pear-praises';
const IDLE_TIME = 8000;

const splitLines = value => (value || '').split(' / ').filter(Boolean);

function shuffle(lines) {
    const result = [...lines];
    for (let index = result.length - 1; index > 0; index--) {
        const other = Math.floor(Math.random() * (index + 1));
        [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
}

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

function rainPears(src) {
    const rain = el('div', { class: 'pear-rain', 'aria-hidden': 'true' }, Array.from({ length: 45 }, () => {
        const pear = el('img', { src, alt: '' });
        pear.style.left = `${Math.random() * 100}%`;
        pear.style.height = `${50 + Math.random() * 80}px`;
        pear.style.animationDelay = `${Math.random() * 3}s`;
        pear.style.animationDuration = `${2 + Math.random() * 2}s`;
        pear.style.setProperty('--spin', `${Math.random() * 720 - 360}deg`);
        return pear;
    }));
    document.body.append(rain);
    setTimeout(() => rain.remove(), 7200);
}

export function Poster(meta) {
    const greeting = splitLines(meta.poster_says);
    const thanks = splitLines(meta.poster_thanks);
    const secret = Number(meta.poster_secret) || Infinity;
    const crown = el('img', { class: 'poster-crown', src: 'art/crown.svg', alt: '' });
    const art = el('div', { class: 'poster-pear' }, [
        el('img', { src: meta.poster_art, alt: meta.poster_alt }),
        crown,
    ]);
    const poll = meta.poster_poll && el('img', { class: 'poster-poll', src: meta.poster_poll, alt: meta.poster_poll_alt });
    const bubble = el('div', { class: 'poster-bubble' });
    const counter = el('span', { class: 'poster-count' });
    const box = el('div', { class: 'poster-box' }, [bubble, art]);
    let count = loadCount();
    let queue = [];
    let last;
    let timer;

    const say = lines => {
        bubble.classList.remove('has-poll');
        bubble.replaceChildren(...lines.map(line => el('p', { text: line })));
    };
    const showPoll = () => {
        bubble.classList.add('has-poll');
        bubble.replaceChildren(poll);
        timer = setTimeout(greet, IDLE_TIME);
    };
    const greet = () => {
        bubble.removeAttribute('aria-live');
        say(greeting);
        if (poll) timer = setTimeout(showPoll, IDLE_TIME);
    };
    const sayFor = (lines, duration) => {
        clearTimeout(timer);
        bubble.setAttribute('aria-live', 'polite');
        say(lines);
        timer = setTimeout(greet, duration);
    };
    const showCount = () => {
        counter.textContent = count > 0 ? `x${count}` : '';
        crown.hidden = count < secret;
    };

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
        if (count % secret === 0) {
            if (!reducedMotion) rainPears(meta.poster_art);
            sayFor(splitLines(meta.poster_secret_says.replace('{count}', count)), 10000);
        } else if (thanks.length > 0) {
            if (queue.length === 0) {
                queue = shuffle(thanks);
                if (queue[queue.length - 1] === last) queue.reverse();
            }
            last = queue.pop();
            sayFor([last], 6000);
        }
    };

    greet();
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
