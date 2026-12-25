import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');

describe('index.html structure', () => {
    it('has balanced div and anchor tags (a merge once dropped closing tags)', () => {
        expect((html.match(/<div\b/g) || []).length).toBe((html.match(/<\/div>/g) || []).length);
        expect((html.match(/<a\b/g) || []).length).toBe((html.match(/<\/a>/g) || []).length);
        expect((html.match(/<button\b/g) || []).length).toBe((html.match(/<\/button>/g) || []).length);
    });

    it('loads the EchoTalk intro video only after a click, in a portrait frame', () => {
        const page = new DOMParser().parseFromString(html, 'text/html');
        const section = page.getElementById('collapseTwo')!;
        const script = section.querySelector('script')!.textContent!;
        document.body.innerHTML = section.innerHTML;
        const container = document.getElementById('introVideoContainer')!;
        container.scrollIntoView = () => {};
        new Function(script)();

        expect(container.querySelector('iframe')).toBeNull();
        expect(container.classList.contains('d-none')).toBe(true);

        document.getElementById('loadIntroVideoBtn')!.click();
        document.getElementById('loadIntroVideoBtn')!.click();

        const frames = container.querySelectorAll('iframe');
        expect(frames.length).toBe(1);
        expect(frames[0].getAttribute('src')).toBe('https://www.youtube.com/embed/QyZo4b26AMc?autoplay=1');
        expect(container.classList.contains('d-none')).toBe(false);
        expect(container.getAttribute('style')).toContain('--bs-aspect-ratio');
    });

    it('has unique element ids', () => {
        const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g)).map(m => m[1]);
        const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
        expect(dupes).toEqual([]);
    });
});
