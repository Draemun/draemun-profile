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

function Battery() {
    const fill = el('span', { class: 'battery-fill' });
    const bolt = el('i', { class: 'fa-solid fa-bolt battery-bolt', 'aria-hidden': 'true' });
    const label = el('span');
    const node = el('span', { class: 'header-battery', hidden: true }, [
        bolt,
        el('span', { class: 'battery-shell', 'aria-hidden': 'true' }, [fill]),
        label,
    ]);

    navigator.getBattery?.().then(battery => {
        const update = () => {
            const isPlaceholder = battery.level === 1 && battery.charging;
            const percent = Math.round(battery.level * 100);
            node.hidden = isPlaceholder;
            fill.style.width = `${percent}%`;
            label.textContent = `${percent}%`;
            bolt.hidden = !battery.charging;
            node.classList.toggle('is-low', percent <= 20 && !battery.charging);
            node.setAttribute('title', battery.charging ? 'Battery charging' : 'Battery');
        };
        update();
        battery.addEventListener('levelchange', update);
        battery.addEventListener('chargingchange', update);
    }).catch(() => {});

    return node;
}

export function TerminalHeader(meta) {
    return el('header', { class: 'header-terminal' }, [
        el('span', { class: 'header-id', text: `${meta.system} :: ${meta.name}` }),
        el('div', { class: 'header-meta' }, [
            Clock(),
            Battery(),
            Connection(),
        ]),
    ]);
}
