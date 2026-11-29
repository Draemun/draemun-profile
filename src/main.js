import { listItems, loadContent } from './content.js';
import { el, reducedMotion } from './dom.js';
import { ContentDialog } from './components/content-dialog.js';
import { MusicBar, PageFooter } from './components/footer.js';
import { TerminalHeader } from './components/header.js';
import { Hero } from './components/hero.js';
import { Lightbox } from './components/lightbox.js';
import { Module } from './components/module.js';
import { startGlitches } from './effects/glitch.js';
import { startMatrix } from './effects/matrix.js';

const splitList = value => (value || '').split(',').map(part => part.trim()).filter(Boolean);

function BootError(error) {
    return el('div', { class: 'boot boot-error' }, [
        el('div', { class: 'boot-line', text: '[FATAL] CONTENT_LOAD_FAILED' }),
        el('div', { class: 'boot-line', text: error.message }),
        el('div', { class: 'boot-line boot-hint', text: 'Serve the folder over http (e.g. "npx serve" or "python -m http.server") instead of opening the file directly.' }),
    ]);
}

async function boot() {
    const app = document.getElementById('app');

    if (!reducedMotion) {
        startMatrix(document.getElementById('matrix'));
        startGlitches();
    }

    try {
        const site = await loadContent('site');
        const modules = await Promise.all(splitList(site.meta.modules).map(loadContent));
        const dialogNames = [...new Set(modules.map(module => module.meta.opens).filter(Boolean))];
        const dialogContents = await Promise.all(dialogNames.map(loadContent));

        const dialogs = Object.fromEntries(dialogContents.map(content => [content.name, ContentDialog(content)]));
        const onOpen = name => dialogs[name]?.showModal();

        app.replaceChildren(
            el('span', { class: 'corner corner-tl', 'aria-hidden': 'true' }),
            el('span', { class: 'corner corner-tr', 'aria-hidden': 'true' }),
            el('span', { class: 'corner corner-bl', 'aria-hidden': 'true' }),
            el('span', { class: 'corner corner-br', 'aria-hidden': 'true' }),
            TerminalHeader(site.meta),
            Hero(site.meta, listItems(site.blocks)),
            el('div', { class: 'module-grid' }, modules.map(module => Module(module, { onOpen }))),
            MusicBar(site.meta),
            PageFooter(site.meta),
        );
        app.classList.add('is-ready');
        document.body.append(...Object.values(dialogs), Lightbox());
        document.title = site.meta.name || document.title;
    } catch (error) {
        app.replaceChildren(BootError(error));
        console.error(error);
    }
}

boot();
