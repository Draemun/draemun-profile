import { svg } from '../dom.js';

const path = (points, close = false) =>
    `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}${close ? 'Z' : ''}`;

const stripes = (from, to, top, bottom, width = 9, gap = 6) => {
    const slant = (bottom - top) * 0.9;
    const count = Math.max(0, Math.floor((to - from - slant + gap) / (width + gap)));
    return Array.from({ length: count }, (_, index) => {
        const x = from + index * (width + gap);
        return [[x, bottom], [x + slant, top], [x + slant + width, top], [x + width, bottom]];
    });
};

const mirror = (points, w) => points.map(([x, y]) => [w - x, y]);

function panelShape(w, h) {
    const cut = 24;
    const step = 17;
    const run = Math.min(190, w * 0.4);
    const tab = Math.min(200, w * 0.4);
    const tabStart = w * 0.5 - tab / 2;
    return {
        outline: [
            [0, 0], [w, 0], [w, h - step - cut], [w - cut, h - step], [w - cut - run, h - step],
            [w - cut - run - step, h], [cut, h], [0, h - cut],
        ],
        solids: [
            [[tabStart, 0], [tabStart + tab, 0], [tabStart + tab - 12, 10], [tabStart + 12, 10]],
            [[0, h - cut + 7], [0, h], [cut - 7, h]],
            ...stripes(w - cut - run - step + 8, w, h - step + 5, h + 1),
        ],
    };
}

function mainShape(w, h) {
    const cut = 30;
    const wide = w > 600;
    const dip = wide ? 15 : 9;
    const half = wide ? 130 : w * 0.18;
    const mid = w / 2;
    const tab = (y, direction) => [
        [mid - half - dip + 6, y], [mid + half + dip - 6, y],
        [mid + half - 2, y + direction * (dip - 5)], [mid - half + 2, y + direction * (dip - 5)],
    ];
    const corner = [[0, h - cut + 9], [0, h], [cut - 9, h]];
    const topCorner = [[0, cut - 9], [0, 0], [cut - 9, 0]];
    const sideBar = [[-2, 120], [4, 126], [4, 214], [-2, 220]];
    const trace = [[-8, h - 250], [-8, h - 4], [4, h + 8], [w * 0.3, h + 8]];
    return {
        outline: [
            [cut, 0], [mid - half - dip, 0], [mid - half, dip], [mid + half, dip], [mid + half + dip, 0],
            [w - cut, 0], [w, cut], [w, h - cut], [w - cut, h],
            [mid + half + dip, h], [mid + half, h - dip], [mid - half, h - dip], [mid - half - dip, h],
            [cut, h], [0, h - cut], [0, cut],
        ],
        solids: [tab(0, 1), tab(h, -1), ...[corner, topCorner, sideBar].flatMap(points => [points, mirror(points, w)])],
        traces: [trace, mirror(trace, w)],
    };
}

function modalShape(w, h) {
    const cut = 24;
    return {
        outline: [[cut, 0], [w, 0], [w, h - cut], [w - cut, h], [0, h], [0, cut]],
        solids: [[[0, 0], [cut - 7, 0], [0, cut - 7]], [[w, h], [w - cut + 7, h], [w, h - cut + 7]]],
    };
}

function dividerShape(w) {
    const mid = w / 2;
    const reach = Math.min(mid - 8, 470);
    const inner = Math.max(114, reach - 60);
    const at = points => points.map(([x, y]) => [mid + x, y]);
    const both = points => at([...points, ...points.map(([x, y]) => [-x, y]).reverse()]);
    const block = reach > 300 ? stripes(mid - 250, mid - 125, 4, 15) : [];
    return {
        solids: [at([[-20, 17], [20, 17], [30, 27], [-30, 27]]), ...block, ...block.map(points => mirror(points, w))],
        traces: [
            both([[-reach, 10], [-reach + 26, 36], [-66, 36], [-38, 8]]),
            both([[-inner, 22], [-110, 22], [-96, 8], [-78, 8], [-50, 36]]),
        ],
    };
}

const shapes = { panel: panelShape, main: mainShape, modal: modalShape, divider: dividerShape };

export function attachFrame(host, { shape = 'panel', flipX = false, flipY = false } = {}) {
    const outline = svg('path', { class: 'hud-frame-outline' });
    const solids = svg('path', { class: 'hud-frame-solid' });
    const traces = svg('path', { class: 'hud-frame-trace' });
    const nodes = svg('g', { class: 'hud-frame-nodes' });
    host.classList.add('hud-framed');
    host.classList.toggle('hud-flip-y', flipY);
    host.prepend(svg('svg', { class: `hud-frame hud-frame-${shape}`, 'aria-hidden': 'true' }, [outline, solids, traces, nodes]));

    const draw = () => {
        const w = host.offsetWidth;
        const h = host.offsetHeight;
        if (!w || !h) return;
        const flip = points => points.map(([x, y]) => [flipX ? w - x : x, flipY ? h - y : y]);
        const parts = { outline: [], solids: [], traces: [], ...shapes[shape](w, h) };
        if (parts.outline.length) outline.setAttribute('d', path(flip(parts.outline), true));
        solids.setAttribute('d', parts.solids.map(points => path(flip(points), true)).join(''));
        traces.setAttribute('d', parts.traces.map(points => path(flip(points))).join(''));
        nodes.replaceChildren(...parts.traces.flatMap(points => flip([points[0], points[points.length - 1]]))
            .map(([cx, cy]) => svg('circle', { cx, cy, r: 3.5 })));
    };

    new ResizeObserver(draw).observe(host);
    return host;
}
