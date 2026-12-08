import { el } from '../dom.js';

function Connection() {
    const label = el('span', { class: 'header-online' });
    const node = el('span', { class: 'header-connection' }, [
        label,
        el('span', { class: 'signal-bars', 'aria-hidden': 'true' },
            [6, 10, 14, 18, 22].map(height => el('span', { style: `height:${height}px` }))),
    ]);
    const update = () => {
        label.textContent = navigator.onLine ? '● ONLINE' : '○ OFFLINE';
        node.classList.toggle('is-offline', !navigator.onLine);
    };
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return node;
}

function Clock() {
    const clock = el('time', { class: 'header-clock' });
    const tick = () => { clock.textContent = new Date().toLocaleTimeString(); };
    tick();
    setInterval(tick, 1000);
    return clock;
}

export function TerminalHeader(meta) {
    return el('header', { class: 'header-terminal' }, [
        el('span', { class: 'header-id', text: `${meta.system} :: ${meta.name}` }),
        el('div', { class: 'header-meta' }, [
            Clock(),
            Connection(),
        ]),
    ]);
}
