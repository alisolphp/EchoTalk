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
        const section = page.getElementById('collapseOne')!;
        const script = Array.from(section.querySelectorAll('script'), s => s.textContent!).find(s => s.includes('loadIntroVideoBtn'))!;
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

    it('keeps a link to the intro video on YouTube', () => {
        const page = new DOMParser().parseFromString(html, 'text/html');
        const link = page.querySelector<HTMLAnchorElement>('#collapseOne a[href="https://youtube.com/shorts/QyZo4b26AMc"]')!;

        expect(link.getAttribute('target')).toBe('_blank');
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    });

    it.each(['echotalk.ir', 'www.echotalk.ir'])('plays the intro video from its own files on %s (no YouTube without a VPN)', hostname => {
        const page = new DOMParser().parseFromString(html, 'text/html');
        const section = page.getElementById('collapseOne')!;
        const script = Array.from(section.querySelectorAll('script'), s => s.textContent!).find(s => s.includes('loadIntroVideoBtn'))!;
        document.body.innerHTML = section.outerHTML;
        const container = document.getElementById('introVideoContainer')!;
        new Function('location', script)({ hostname });

        expect(document.getElementById('loadIntroVideoBtn')!.parentElement!.classList.contains('d-none')).toBe(true);
        // Nothing is downloaded until the section is opened.
        expect(container.querySelector('video')).toBeNull();

        const open = () => document.getElementById('collapseOne')!.dispatchEvent(new Event('show.bs.collapse'));
        open();
        open();

        const videos = container.querySelectorAll('video');
        expect(videos.length).toBe(1);
        expect(videos[0].getAttribute('src')).toBe('/s3/EchoTalk/echotalk-intro.mp4');
        expect(videos[0].getAttribute('poster')).toBe('/s3/EchoTalk/echotalk-intro-cover.jpg');
        expect(videos[0].getAttribute('preload')).toBe('none');
        expect(videos[0].hasAttribute('controls')).toBe(true);
        expect(videos[0].hasAttribute('playsinline')).toBe(true);
        expect(container.querySelector('iframe')).toBeNull();
        expect(container.classList.contains('d-none')).toBe(false);
    });

    it('has unique element ids', () => {
        const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g)).map(m => m[1]);
        const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
        expect(dupes).toEqual([]);
    });
});
