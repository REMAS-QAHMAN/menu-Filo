const introDurationMs = 1_000;
const logoWaitMs = 1_500;
const page = document.documentElement;

page.classList.add('show-intro');

document.addEventListener('DOMContentLoaded', () => {
    const logo = document.querySelector('.intro-logo');

    function startIntroTimer() {
        window.clearTimeout(logoWait);
        logo.removeEventListener('load', startIntroTimer);
        logo.removeEventListener('error', startIntroTimer);
        window.setTimeout(() => {
            page.classList.remove('show-intro');
        }, introDurationMs);
    }

    const logoWait = window.setTimeout(startIntroTimer, logoWaitMs);
    if (logo.complete) {
        startIntroTimer();
    } else {
        logo.addEventListener('load', startIntroTimer);
        logo.addEventListener('error', startIntroTimer);
    }
}, { once: true });
