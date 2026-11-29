const CHARS = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
const CELL = 20;
const FRAME_MS = 70;

export function startMatrix(canvas) {
    const context = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let drops = [];

    const resize = () => {
        const ratio = window.devicePixelRatio || 1;
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        drops = Array.from({ length: Math.ceil(width / CELL) }, () => ({
            y: -Math.random() * height,
            speed: 4 + Math.random() * 10,
        }));
    };

    let last = 0;
    const frame = time => {
        requestAnimationFrame(frame);
        if (time - last < FRAME_MS || document.hidden) return;
        last = time;

        context.globalCompositeOperation = 'destination-out';
        context.fillStyle = 'rgba(0, 0, 0, 0.12)';
        context.fillRect(0, 0, width, height);
        context.globalCompositeOperation = 'source-over';
        context.font = '13px "Share Tech Mono", monospace';

        drops.forEach((drop, column) => {
            if (drop.y > 0) {
                context.fillStyle = `rgba(240, 180, 41, ${0.08 + Math.random() * 0.14})`;
                context.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], column * CELL, drop.y);
            }
            drop.y += drop.speed;
            if (drop.y > height + CELL && Math.random() > 0.97) {
                drop.y = -Math.random() * height * 0.5;
                drop.speed = 4 + Math.random() * 10;
            }
        });
    };

    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(frame);
}
