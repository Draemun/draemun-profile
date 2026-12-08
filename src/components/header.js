import { el } from '../dom.js';

function SignalBars() {
    return el('div', { class: 'signal-bars', 'aria-hidden': 'true' },
        [6, 10, 14, 18, 22].map(height => el('span', { style: `height:${height}px` })));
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
            const percent = Math.round(battery.level * 100);
            fill.style.width = `${percent}%`;
            label.textContent = `${percent}%`;
            bolt.hidden = !battery.charging;
            node.classList.toggle('is-low', percent <= 20 && !battery.charging);
            node.setAttribute('title', battery.charging ? 'Battery charging' : 'Battery');
        };
        update();
        battery.addEventListener('levelchange', update);
        battery.addEventListener('chargingchange', update);
        node.hidden = false;
    }).catch(() => {});

    return node;
}

export function TerminalHeader(meta) {
    return el('header', { class: 'header-terminal' }, [
        el('span', { class: 'header-id', text: `${meta.system} :: ${meta.name}` }),
        el('div', { class: 'header-meta' }, [
            Clock(),
            Battery(),
            el('span', { class: 'header-online', text: '● ONLINE' }),
            SignalBars(),
        ]),
    ]);
}
