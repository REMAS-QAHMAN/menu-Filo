const introDurationMs = 1_000;
const page = document.documentElement;

page.classList.add('show-intro');

document.addEventListener('DOMContentLoaded', () => {
    window.setTimeout(() => {
        page.classList.remove('show-intro');
    }, introDurationMs);
}, { once: true });
