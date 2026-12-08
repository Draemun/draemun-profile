export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function el(tag, props = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
        if (value == null || value === false) continue;
        if (key === 'class') node.className = value;
        else if (key === 'text') node.textContent = value;
        else if (key === 'html') node.innerHTML = value;
        else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
        else node.setAttribute(key, value === true ? '' : value);
    }
    node.append(...[].concat(children).filter(child => child || child === 0));
    return node;
}

export function svg(tag, props = {}, children = []) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(props)) {
        if (value != null && value !== false) node.setAttribute(key, value);
    }
    node.append(...[].concat(children).filter(Boolean));
    return node;
}
