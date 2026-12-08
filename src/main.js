import { listItems, loadContent } from './content.js';
import { el, reducedMotion } from './dom.js';
import { CommissionDialog } from './components/commissions.js';
import { MusicBar, PageFooter } from './components/footer.js';
import { TerminalHeader } from './components/header.js';
import { Hero, StatusBar } from './components/hero.js';
import { Lightbox } from './components/lightbox.js';
import { Module } from './components/module.js';
import { startGlitches } from './effects/glitch.js';
import { startMatrix } from './effects/matrix.js';
import { fitToScreen } from './fit.js';
import { attachFrame } from './hud/frame.js';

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
        const columns = await Promise.all(['left', 'center', 'right'].map(async side =>
            ({ side, modules: await Promise.all(splitList(site.meta[side]).map(loadContent)) })));
        const modules = columns.flatMap(column => column.modules);
        const dialogNames = [...new Set(modules.map(module => module.meta.opens).filter(Boolean))];
        const dialogContents = await Promise.all(dialogNames.map(loadContent));

        const dialogs = Object.fromEntries(dialogContents.map(content => [content.name, CommissionDialog(content)]));
        const onOpen = name => dialogs[name]?.showModal();

        app.replaceChildren(
            TerminalHeader(site.meta),
            StatusBar(listItems(site.blocks)),
            el('div', { class: 'dashboard' }, columns.map(({ side, modules: entries }) =>
                el('div', { class: `column column-${side}` }, [
                    side === 'left' && Hero(site.meta),
                    ...entries.map(module => attachFrame(Module(module, { onOpen }), {
                        shape: side === 'center' ? 'screen' : 'panel',
                        flipX: side === 'right',
                    })),
                ]))),
            MusicBar(site.meta),
            PageFooter(site.meta),
        );
        attachFrame(app, { shape: 'main' });
        app.classList.add('is-ready');
        fitToScreen(app.parentElement);
        document.body.append(...Object.values(dialogs), Lightbox());
        document.title = site.meta.name || document.title;
    } catch (error) {
        app.replaceChildren(BootError(error));
        console.error(error);
    }
}

boot();
