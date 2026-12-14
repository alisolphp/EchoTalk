import { describe, it, expect, beforeEach } from 'vitest';
import {
    renderRatingPrompt, isRatingHost, RATING_CONTENT, RATING_DISMISS_KEY,
} from '../../services/rating.service';

const BAZAAR_URL = 'https://cafebazaar.ir/app/ir.alisolphp.echotalk';

describe('Cafe Bazaar rating prompt', () => {
    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
        document.body.innerHTML = '<div id="session-complete-container"><button id="restartPracticeBtn"></button></div>';
    });
    const box = () => document.getElementById('session-complete-container')!;

    it('only counts echotalk.ir (and www) as the rating host', () => {
        expect(isRatingHost('echotalk.ir')).toBe(true);
        expect(isRatingHost('www.echotalk.ir')).toBe(true);
        expect(isRatingHost('alisolphp.github.io')).toBe(false);
        expect(isRatingHost('localhost')).toBe(false);
        expect(isRatingHost('evil-echotalk.ir')).toBe(false);
        expect(isRatingHost('echotalk.ir.evil.com')).toBe(false);
    });

    it('renders nothing on other hosts', () => {
        renderRatingPrompt(box(), 'alisolphp.github.io');
        expect(document.querySelector('.rating-prompt')).toBeNull();
    });

    it('renders English text, five stars and one safe link to Cafe Bazaar on echotalk.ir', () => {
        renderRatingPrompt(box(), 'echotalk.ir');
        const el = document.querySelector('.rating-prompt')!;
        expect(el).not.toBeNull();
        expect(el.textContent).toContain(RATING_CONTENT.text);
        expect(el.textContent).toContain('Cafe Bazaar');
        expect(el.querySelectorAll('.bi-star-fill')).toHaveLength(5);
        const links = el.querySelectorAll('a');
        expect(links).toHaveLength(1);
        expect(links[0].getAttribute('href')).toBe(BAZAAR_URL);
        expect(links[0].target).toBe('_blank');
        expect(links[0].rel).toContain('noopener');
        expect(links[0].getAttribute('aria-label')).toContain('5 stars');
        expect(el.getAttribute('dir')).toBe('auto');
    });

    it('is built from DOM nodes, never from HTML strings', () => {
        renderRatingPrompt(box(), 'echotalk.ir');
        expect(document.querySelectorAll('.rating-prompt script, .rating-prompt img')).toHaveLength(0);
    });

    it('does not duplicate when rendered twice', () => {
        renderRatingPrompt(box(), 'echotalk.ir');
        renderRatingPrompt(box(), 'echotalk.ir');
        expect(document.querySelectorAll('.rating-prompt')).toHaveLength(1);
    });

    it('close removes it, remembers across visits, and moves focus to the main button', () => {
        renderRatingPrompt(box(), 'echotalk.ir');
        (document.querySelector('.rating-prompt .btn-close') as HTMLButtonElement).click();
        expect(document.querySelector('.rating-prompt')).toBeNull();
        expect(localStorage.getItem(RATING_DISMISS_KEY)).toBe('1');
        expect(document.activeElement?.id).toBe('restartPracticeBtn');
        renderRatingPrompt(box(), 'echotalk.ir');
        expect(document.querySelector('.rating-prompt')).toBeNull();
    });

    it('clicking the Bazaar link also counts as done and stops asking', () => {
        renderRatingPrompt(box(), 'echotalk.ir');
        const link = document.querySelector('.rating-prompt a') as HTMLAnchorElement;
        link.addEventListener('click', e => e.preventDefault());
        link.click();
        expect(localStorage.getItem(RATING_DISMISS_KEY)).toBe('1');
        renderRatingPrompt(box(), 'echotalk.ir');
        expect(document.querySelector('.rating-prompt')).toBeNull();
    });

    it('still renders when storage throws', () => {
        const orig = Storage.prototype.getItem;
        Storage.prototype.getItem = () => { throw new Error('blocked'); };
        try {
            renderRatingPrompt(box(), 'echotalk.ir');
            expect(document.querySelector('.rating-prompt')).not.toBeNull();
        } finally {
            Storage.prototype.getItem = orig;
        }
    });

    it('is placed after the promo block, below the other content', () => {
        box().insertAdjacentHTML('beforeend', '<aside class="promo-block"></aside>');
        renderRatingPrompt(box(), 'echotalk.ir');
        const kids = Array.from(box().children);
        expect(kids.indexOf(document.querySelector('.rating-prompt')!)).toBeGreaterThan(
            kids.indexOf(document.querySelector('.promo-block')!));
    });
});
