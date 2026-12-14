/**
 * A small, closable "rate us on Cafe Bazaar" box. It is shown only on echotalk.ir, only on the
 * session-complete screen, and never again once the visitor closed it or followed the link.
 */

export const RATING_CONTENT = {
    text: 'Enjoying EchoTalk? A quick 5-star rating on Cafe Bazaar helps other learners find it.',
    linkText: 'Rate on Cafe Bazaar',
    linkLabel: 'Rate EchoTalk 5 stars on Cafe Bazaar',
    href: 'https://cafebazaar.ir/app/ir.alisolphp.echotalk',
    dismissLabel: 'Close the rating request',
    regionLabel: 'Rate this app',
} as const;

/** localStorage key: set once the visitor closed the box or opened the Bazaar page. */
export const RATING_DISMISS_KEY = 'echotalk_rating_done';

const RATING_HOSTS = ['echotalk.ir', 'www.echotalk.ir'];

export function isRatingHost(hostname: string): boolean {
    return RATING_HOSTS.includes(hostname.toLowerCase());
}

function isDone(): boolean {
    try {
        return localStorage.getItem(RATING_DISMISS_KEY) === '1';
    } catch {
        return false;
    }
}

function rememberDone(): void {
    try {
        localStorage.setItem(RATING_DISMISS_KEY, '1');
    } catch {
        // Storage may be unavailable; the box then shows again next time.
    }
}

/** Renders the box at the end of the container unless it was closed before or the host is not echotalk.ir. */
export function renderRatingPrompt(container: Element | null, hostname: string = window.location.hostname): void {
    if (!container) return;
    container.querySelectorAll('.rating-prompt').forEach(el => el.remove());
    if (!isRatingHost(hostname) || isDone()) return;

    const box = document.createElement('aside');
    box.className = 'rating-prompt rounded px-3 py-2 mt-3 d-flex align-items-start gap-2';
    box.setAttribute('aria-label', RATING_CONTENT.regionLabel);
    box.setAttribute('dir', 'auto');

    const body = document.createElement('div');
    body.className = 'flex-grow-1';

    const p = document.createElement('p');
    p.className = 'mb-1';
    p.textContent = RATING_CONTENT.text;
    body.appendChild(p);

    const a = document.createElement('a');
    a.href = RATING_CONTENT.href;
    a.target = '_blank';
    a.rel = 'noopener';
    a.className = 'rating-link';
    a.setAttribute('aria-label', RATING_CONTENT.linkLabel);
    const stars = document.createElement('span');
    stars.className = 'rating-stars';
    stars.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 5; i++) {
        const star = document.createElement('i');
        star.className = 'bi bi-star-fill';
        stars.appendChild(star);
    }
    a.appendChild(stars);
    a.appendChild(document.createTextNode(' ' + RATING_CONTENT.linkText));
    a.addEventListener('click', rememberDone);
    body.appendChild(a);

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'btn-close flex-shrink-0';
    close.setAttribute('aria-label', RATING_CONTENT.dismissLabel);
    close.addEventListener('click', () => {
        rememberDone();
        document.querySelectorAll('.rating-prompt').forEach(el => el.remove());
        // The focused button is gone: move focus to the main action.
        document.getElementById('restartPracticeBtn')?.focus();
    });

    box.appendChild(body);
    box.appendChild(close);
    container.appendChild(box);
}
