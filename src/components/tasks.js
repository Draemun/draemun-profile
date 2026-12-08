import { listItems } from '../content.js';
import { el, reducedMotion } from '../dom.js';
import { inline } from '../markdown.js';

const TICK_MS = 1600;
const RESTART_MS = 2600;

const jitter = range => (Math.random() - 0.5) * 2 * range;

function createTask(item, index, onSelect) {
    const base = Math.min(100, parseFloat(item.attrs) || 10);
    const name = el('button', { class: 'task-name', type: 'button', 'aria-pressed': 'false', html: inline(item.text) });
    const status = el('td', { class: 'task-status' });
    const load = el('td', { class: 'task-number' });
    const memory = el('td', { class: 'task-number' });
    const row = el('tr', { class: 'task-row' }, [el('td', {}, [name]), status, load, memory]);
    const task = { label: name.textContent, row, name, base, load: base, alive: true };

    task.draw = () => {
        status.textContent = task.alive ? 'Running' : 'Ended';
        load.textContent = `${task.load.toFixed(1)}%`;
        memory.textContent = `${Math.round(task.load * 41 + (task.alive ? 120 + index * 17 : 0))} MB`;
        load.style.setProperty('--heat', task.load / 100);
        memory.style.setProperty('--heat', task.load / 160);
        row.classList.toggle('is-ended', !task.alive);
    };
    row.addEventListener('click', () => onSelect(task));
    return task;
}

export function TaskManager(blocks) {
    const idleMessage = blocks.filter(block => block.type === 'paragraph').map(block => inline(block.lines.join(' '))).join('<br>');
    const message = el('p', { class: 'task-message', role: 'status', html: idleMessage });
    const total = el('span', { class: 'task-total' });
    let selected = null;

    const select = task => {
        selected = selected === task ? null : task;
        tasks.forEach(other => {
            other.row.classList.toggle('is-selected', other === selected);
            other.name.setAttribute('aria-pressed', String(other === selected));
        });
        endButton.disabled = !selected?.alive;
    };

    const tasks = listItems(blocks).map((item, index) => createTask(item, index, select));

    const draw = () => {
        tasks.forEach(task => task.draw());
        total.textContent = `${Math.min(100, Math.round(tasks.reduce((sum, task) => sum + task.load, 0)))}%`;
    };

    const endTask = () => {
        const task = selected;
        if (!task?.alive) return;
        task.alive = false;
        task.load = 0;
        message.textContent = `[ENDED] ${task.label}`;
        select(task);
        draw();
        setTimeout(() => {
            task.alive = true;
            task.load = task.base;
            message.textContent = `[ERROR] ${task.label} restarted itself`;
            if (selected === task) endButton.disabled = false;
            draw();
            setTimeout(() => {
                if (tasks.every(other => other.alive)) message.innerHTML = idleMessage;
            }, RESTART_MS);
        }, RESTART_MS);
    };

    const endButton = el('button', { class: 'task-end', type: 'button', disabled: true, text: 'END TASK', onclick: endTask });

    draw();
    if (!reducedMotion) {
        setInterval(() => {
            if (document.hidden) return;
            tasks.filter(task => task.alive).forEach(task => {
                task.load = Math.max(0.1, Math.min(100, task.base + jitter(Math.max(1, task.base * 0.12))));
            });
            draw();
        }, TICK_MS);
    }

    return el('div', { class: 'task-manager' }, [
        el('table', { class: 'task-table' }, [
            el('thead', {}, [el('tr', {}, [
                el('th', { scope: 'col', text: 'Name' }),
                el('th', { scope: 'col', class: 'task-status', text: 'Status' }),
                el('th', { scope: 'col', class: 'task-number' }, [total, 'Brain']),
                el('th', { scope: 'col', class: 'task-number' }, [el('span', { class: 'task-total', text: '0%' }), 'Memory']),
            ])]),
            el('tbody', {}, tasks.map(task => task.row)),
        ]),
        el('div', { class: 'task-footer' }, [message, endButton]),
    ]);
}
