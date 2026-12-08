import { svg } from '../dom.js';

const line = (points, close = false) =>
    `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}${close ? 'Z' : ''}`;

const ticks = (x, y, count, size = 7, gap = 8) =>
    Array.from({ length: count }, (_, index) => [[x, y + index * gap + size], [x + size, y + index * gap]]);

function panelShape(w, h) {
    const cut = 24;
    const nick = 10;
    const notch = 9;
    const top = h * 0.4;
    const bottom = top + 64;
    return {
        outline: [
            [cut, 0], [w - nick, 0], [w, nick], [w, h - cut], [w - cut, h], [nick, h], [0, h - nick],
            [0, bottom + notch], [notch, bottom], [notch, top], [0, top - notch], [0, cut],
        ],
        accents: [
            [[0, cut + 34], [0, cut], [cut, 0], [cut + 72, 0]],
            [[w, h - cut - 18], [w, h - cut], [w - cut, h], [w - cut - 110, h]],
        ],
        ticks: ticks(-2, top + 8, 6),
    };
}

function mainShape(w, h) {
    const cut = 26;
    const dip = 8;
    const half = Math.min(130, w * 0.16);
    const mid = w / 2;
    const arm = Math.min(150, w * 0.2);
    const corner = (x, y, dx, dy) => [[x, y + dy * (cut + 60)], [x, y + dy * cut], [x + dx * cut, y], [x + dx * (cut + arm), y]];
    return {
        outline: [
            [cut, 0], [mid - half - dip, 0], [mid - half, dip], [mid + half, dip], [mid + half + dip, 0],
            [w - cut, 0], [w, cut], [w, h - cut], [w - cut, h],
            [mid + half + dip, h], [mid + half, h - dip], [mid - half, h - dip], [mid - half - dip, h],
            [cut, h], [0, h - cut], [0, cut],
        ],
        accents: [corner(0, 0, 1, 1), corner(w, 0, -1, 1), corner(0, h, 1, -1), corner(w, h, -1, -1)],
        ticks: [...ticks(-9, 110, 9), ...ticks(w + 2, 110, 9), ...ticks(-9, h - 190, 9), ...ticks(w + 2, h - 190, 9)],
    };
}

function modalShape(w, h) {
    const cut = 24;
    return {
        outline: [[cut, 0], [w, 0], [w, h - cut], [w - cut, h], [0, h], [0, cut]],
        accents: [
            [[0, cut + 60], [0, cut], [cut, 0], [cut + 130, 0]],
            [[w, h - cut - 60], [w, h - cut], [w - cut, h], [w - cut - 130, h]],
        ],
        ticks: [],
    };
}

const shapes = { panel: panelShape, main: mainShape, modal: modalShape };

export function attachFrame(host, { shape = 'panel', flipX = false, flipY = false } = {}) {
    const outline = svg('path', { class: 'hud-frame-outline' });
    const accents = svg('path', { class: 'hud-frame-accent' });
    const marks = svg('path', { class: 'hud-frame-ticks' });
    host.classList.add('hud-framed');
    host.prepend(svg('svg', { class: `hud-frame hud-frame-${shape}`, 'aria-hidden': 'true' }, [outline, accents, marks]));

    const draw = () => {
        const w = host.offsetWidth;
        const h = host.offsetHeight;
        if (!w || !h) return;
        const flip = points => points.map(([x, y]) => [flipX ? w - x : x, flipY ? h - y : y]);
        const parts = shapes[shape](w, h);
        outline.setAttribute('d', line(flip(parts.outline), true));
        accents.setAttribute('d', parts.accents.map(points => line(flip(points))).join(''));
        marks.setAttribute('d', parts.ticks.map(points => line(flip(points))).join(''));
    };

    new ResizeObserver(draw).observe(host);
    return host;
}
