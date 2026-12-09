import { listItems, loadContent } from '../content.js';
import { el, reducedMotion } from '../dom.js';

const STORAGE_KEY = 'pear-praises';
const POLL_WITHIN = 5;
const PRELOAD = 3;
const TEXT_TIME = 6000;
const PICTURE_TIME = 8000;
const SECRET_TIME = 10000;
const MILESTONE_TIME = 12000;
const PARTY_TIME = 11000;
const CONGA = 9;
const CONFETTI = ['#ff3d6e', '#f0b429', '#ffffff', '#3df0c8', '#8a5cff'];
const IMAGE = /!\[([^\]]*)\]\(([^)\s]+)\)/;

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

async function loadMemes(name) {
    const { blocks } = await loadContent(name);
    return listItems(blocks)
        .map(item => item.text.match(IMAGE))
        .filter(Boolean)
        .map(([, alt, src]) => el('img', { class: 'poster-picture', loading: 'lazy', src, alt }));
}

function rain(className, amount, makePiece) {
    const rain = el('div', { class: className, 'aria-hidden': 'true' }, Array.from({ length: amount }, () => {
        const pear = makePiece();
        pear.style.left = `${Math.random() * 100}%`;
        pear.style.animationDelay = `${Math.random() * 3}s`;
        pear.style.animationDuration = `${2 + Math.random() * 2}s`;
        pear.style.setProperty('--spin', `${Math.random() * 720 - 360}deg`);
        return pear;
    }));
    document.body.append(rain);
    setTimeout(() => rain.remove(), 7200);
}

function rainPears(src, amount, gold) {
    rain(gold ? 'pear-rain is-gold' : 'pear-rain', amount, () => {
        const pear = el('img', { src, alt: '' });
        pear.style.height = `${50 + Math.random() * 80}px`;
        return pear;
    });
}

function confetti() {
    rain('pear-rain confetti', 160, () => {
        const piece = el('span');
        piece.style.background = CONFETTI[Math.floor(Math.random() * CONFETTI.length)];
        return piece;
    });
}

function congaLine(src) {
    const line = el('div', { class: 'pear-conga', 'aria-hidden': 'true' }, Array.from({ length: CONGA }, (_, index) => {
        const dancer = el('div', { class: 'pear-conga-dancer' }, [
            el('img', { src, alt: '' }),
            el('img', { class: 'pear-conga-hat', src: 'art/party-hat.svg', alt: '' }),
        ]);
        dancer.style.animationDelay = `${index * -0.2}s`;
        dancer.style.setProperty('--hue', `${index * 40}deg`);
        return dancer;
    }));
    line.addEventListener('animationend', event => {
        if (event.target === line) line.remove();
    });
    document.body.append(line);
}

function paradePear(src) {
    const parade = el('div', { class: 'pear-parade', 'aria-hidden': 'true' }, [
        el('div', { class: 'pear-parade-dancer' }, [el('img', { src, alt: '' })]),
    ]);
    parade.addEventListener('animationend', event => {
        if (event.target === parade) parade.remove();
    });
    document.body.append(parade);
}

export function Poster(meta) {
    const greeting = splitLines(meta.poster_says);
    const thanks = splitLines(meta.poster_thanks);
    const secret = Number(meta.poster_secret) || Infinity;
    const gold = Number(meta.poster_gold) || Infinity;
    const god = Number(meta.poster_god) || Infinity;
    const crown = el('img', { class: 'poster-crown', src: 'art/crown.svg', alt: '' });
    const hat = el('img', { class: 'poster-hat', src: 'art/party-hat.svg', alt: '' });
    const art = el('div', { class: 'poster-pear' }, [
        el('img', { src: meta.poster_art, alt: meta.poster_alt }),
        crown,
        hat,
    ]);
    const poll = meta.poster_poll && el('img', { class: 'poster-picture', src: meta.poster_poll, alt: meta.poster_poll_alt });
    const bubble = el('div', { class: 'poster-bubble' });
    const counter = el('span', { class: 'poster-count' });
    const label = el('span');
    const box = el('div', { class: 'poster-box' }, [bubble, art]);
    const stage = el('div', { class: 'poster-stage' }, [
        el('img', { src: meta.poster, alt: '', width: 1000, height: 800 }),
        box,
    ]);
    let count = loadCount();
    let memes = [];
    let queue = [];
    let last;
    let timer;

    const say = lines => {
        bubble.classList.toggle('has-picture', lines.some(line => line instanceof Element));
        bubble.replaceChildren(...lines.map(line => line instanceof Element ? line : el('p', { text: line })));
    };
    const greet = () => {
        bubble.removeAttribute('aria-live');
        say(greeting);
    };
    const sayFor = (lines, duration) => {
        clearTimeout(timer);
        bubble.setAttribute('aria-live', 'polite');
        say(lines);
        timer = setTimeout(greet, duration);
    };
    const preload = () => {
        for (const reply of queue.slice(-PRELOAD)) {
            if (reply instanceof Element) reply.loading = 'eager';
        }
    };
    const fillQueue = () => {
        queue = shuffle([...thanks, ...memes]);
        if (queue[queue.length - 1] === last) queue.reverse();
        if (poll) queue.splice(Math.max(0, queue.length - Math.floor(Math.random() * POLL_WITHIN)), 0, poll);
        preload();
    };
    const showCount = () => {
        counter.textContent = count > 0 ? `x${count}` : '';
        crown.hidden = count < secret || count >= god;
        hat.hidden = count < god;
        art.classList.toggle('is-gold', count >= gold);
        label.textContent = count >= god && meta.poster_god_button || meta.poster_button;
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
        if (count === god) {
            if (!reducedMotion) {
                confetti();
                congaLine(meta.poster_art);
                stage.classList.add('is-party');
                setTimeout(() => stage.classList.remove('is-party'), PARTY_TIME);
            }
            sayFor(splitLines(meta.poster_god_says), MILESTONE_TIME);
        } else if (count === gold) {
            if (!reducedMotion) {
                rainPears(meta.poster_art, 120, true);
                paradePear(meta.poster_art);
            }
            sayFor(splitLines(meta.poster_gold_says), MILESTONE_TIME);
        } else if (count % secret === 0) {
            if (!reducedMotion) rainPears(meta.poster_art, 45, count >= gold);
            sayFor(splitLines(meta.poster_secret_says.replace('{count}', count)), SECRET_TIME);
        } else if (queue.length > 0) {
            last = queue.pop();
            sayFor([last], last instanceof Element ? PICTURE_TIME : TEXT_TIME);
            if (queue.length === 0) fillQueue();
            else preload();
        }
    };

    greet();
    showCount();
    fillQueue();
    if (meta.poster_memes) {
        loadMemes(meta.poster_memes).then(loaded => {
            memes = loaded;
            fillQueue();
        }).catch(console.error);
    }

    return el('div', { class: 'poster' }, [
        stage,
        meta.poster_button && el('button', { class: 'poster-button', type: 'button', onclick: praise }, [
            label,
            counter,
        ]),
    ]);
}
