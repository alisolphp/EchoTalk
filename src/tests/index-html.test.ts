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

    const openIntroSection = (hostname: string) => {
        const page = new DOMParser().parseFromString(html, 'text/html');
        const section = page.getElementById('collapseOne')!;
        const script = Array.from(section.querySelectorAll('script'), s => s.textContent!).find(s => s.includes('introVideoContainer'))!;
        document.body.innerHTML = section.outerHTML;
        const container = document.getElementById('introVideoContainer')!;
        new Function('location', script)({ hostname });

        // Nothing is requested until the section is opened.
        expect(container.children.length).toBe(0);

        const open = () => document.getElementById('collapseOne')!.dispatchEvent(new Event('show.bs.collapse'));
        open();
        open();

        expect(container.children.length).toBe(1);
        expect(container.classList.contains('d-none')).toBe(false);
        expect(container.getAttribute('style')).toContain('--bs-aspect-ratio');
        expect(document.getElementById('loadIntroVideoBtn')).toBeNull();
        return container.firstElementChild!;
    };

    it('shows the YouTube player as soon as the section is opened, without autoplay', () => {
        const player = openIntroSection('alisolphp.github.io');

        expect(player.tagName).toBe('IFRAME');
        expect(player.getAttribute('src')).toBe('https://www.youtube.com/embed/QyZo4b26AMc');
    });

    it('keeps a link to the intro video on YouTube', () => {
        const page = new DOMParser().parseFromString(html, 'text/html');
        const link = page.querySelector<HTMLAnchorElement>('#collapseOne a[href="https://youtube.com/shorts/QyZo4b26AMc"]')!;

        expect(link.getAttribute('target')).toBe('_blank');
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    });

    it.each(['echotalk.ir', 'www.echotalk.ir'])('plays the intro video from its own files on %s (no YouTube without a VPN)', hostname => {
        const player = openIntroSection(hostname);

        expect(player.tagName).toBe('VIDEO');
        expect(player.getAttribute('src')).toBe('/s3/EchoTalk/echotalk-intro.mp4');
        expect(player.getAttribute('poster')).toBe('/s3/EchoTalk/echotalk-intro-cover.jpg');
        expect(player.getAttribute('preload')).toBe('none');
        expect(player.hasAttribute('controls')).toBe(true);
        expect(player.hasAttribute('playsinline')).toBe(true);
    });

    it('has unique element ids', () => {
        const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g)).map(m => m[1]);
        const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
        expect(dupes).toEqual([]);
    });
});
