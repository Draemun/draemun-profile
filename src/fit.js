const WIDE = window.matchMedia('(min-width: 1000px)');
const DESIGN_WIDTH = 1200;
const MIN_ZOOM = 0.72;
const MAX_ZOOM = 1.6;

export function fitToScreen(container) {
    const fits = zoom => {
        container.style.zoom = zoom;
        return container.getBoundingClientRect().height <= window.innerHeight;
    };

    const largestZoom = () => {
        let low = MIN_ZOOM;
        let high = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, window.innerWidth / DESIGN_WIDTH));
        if (fits(high)) return high;
        for (let step = 0; step < 8; step++) {
            const middle = (low + high) / 2;
            if (fits(middle)) low = middle;
            else high = middle;
        }
        return low;
    };

    const fit = () => {
        container.classList.remove('is-compact');
        container.style.zoom = '';
        if (!WIDE.matches) return;
        let zoom = largestZoom();
        if (zoom < 0.98) {
            container.classList.add('is-compact');
            zoom = largestZoom();
        }
        container.style.zoom = zoom;
    };

    fit();
    window.addEventListener('resize', fit);
    document.fonts?.ready.then(fit);
}
