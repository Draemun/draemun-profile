import { el } from '../dom.js';

const OPTION = /^(.+?)\s+(\d+)$/;

const plural = count => `${count} ${count === 1 ? 'vote' : 'votes'}`;

function parseOptions(value) {
    return (value || '').split(',')
        .map(part => part.trim().match(OPTION))
        .filter(Boolean)
        .map(([, name, votes]) => ({ name, votes: Number(votes) }));
}

export function Poll(question, optionText) {
    const options = parseOptions(optionText);
    if (!question || options.length === 0) return null;
    const total = options.reduce((sum, option) => sum + option.votes, 0);
    const most = Math.max(...options.map(option => option.votes));

    return el('div', { class: 'poll' }, [
        el('p', { class: 'poll-question', text: question }),
        el('ul', { class: 'poll-options' }, options.map(({ name, votes }) => {
            const percent = total ? Math.round(votes / total * 100) : 0;
            const won = total > 0 && votes === most;
            return el('li', { class: won ? 'poll-option is-winner' : 'poll-option', style: `--share:${percent}%` }, [
                el('span', { class: 'poll-label' }, [
                    el('span', { class: 'poll-name', text: name }),
                    el('span', {}, [el('strong', { text: `${percent}%` }), ` ${plural(votes)}`]),
                ]),
                won && el('i', { class: 'fa-solid fa-check poll-check', 'aria-hidden': 'true' }),
            ]);
        })),
        el('p', { class: 'poll-footer', text: `${plural(total)} • Poll closed` }),
    ]);
}
