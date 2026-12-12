/* Progressive enhancements for the homepage; content is readable without JS. */
document.addEventListener('DOMContentLoaded', () => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const header = document.querySelector('.site-header');
    const menuButton = document.querySelector('.menu-toggle');
    const menu = document.querySelector('.mobile-menu');
    const main = document.querySelector('main');
    const footer = document.querySelector('footer');
    const quickBooking = document.querySelector('.mobile-booking');
    const setMenu = (open, restoreFocus = false) => {
        menu.hidden = !open;
        menuButton.setAttribute('aria-expanded', String(open));
        menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        document.body.classList.toggle('menu-open', open);
        [main, footer, quickBooking].forEach(el => { if (el) el.inert = open; });
        if (open) menu.querySelector('a').focus();
        else if (restoreFocus) menuButton.focus();
    };
    menuButton.addEventListener('click', () => setMenu(menu.hidden, true));
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false, true)));
    const trapFocus = (event, elements) => {
        if (event.key !== 'Tab') return;
        const first = elements[0], last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', event => {
        if (menu.hidden) return;
        if (event.key === 'Escape') setMenu(false, true);
        trapFocus(event, [menuButton, ...menu.querySelectorAll('a')]);
    });
    const wide = window.matchMedia('(min-width: 1151px)');
    wide.addEventListener('change', event => { if (event.matches) setMenu(false); });
    let scrollFrame = false;
    const updateHeader = () => { header.classList.toggle('is-scrolled', window.scrollY > 60); scrollFrame = false; };
    updateHeader();
    window.addEventListener('scroll', () => {
        if (!scrollFrame) { scrollFrame = true; requestAnimationFrame(updateHeader); }
    }, { passive: true });

    // Reveal once, near the viewport. No animation loop, parallax or scroll hijacking.
    let observer;
    const pending = new Set();
    if (!motion.matches && 'IntersectionObserver' in window) {
        observer = new IntersectionObserver(entries => entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.remove('motion-pending');
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
            pending.delete(entry.target);
        }), { threshold: 0, rootMargin: '0px 0px 60px 0px' });
        document.querySelectorAll('.reveal').forEach(el => {
            if (el.getBoundingClientRect().top < window.innerHeight) return;
            el.classList.add('motion-pending'); pending.add(el); observer.observe(el);
        });
    }
    motion.addEventListener('change', event => {
        if (!event.matches) return;
        observer?.disconnect();
        pending.forEach(el => el.classList.remove('motion-pending'));
        pending.clear();
    });

    // The two halves come from the original, genuine interior comparison.
    const comparison = document.querySelector('.comparison');
    const range = document.querySelector('#interior-comparison');
    if (comparison && range) {
        comparison.dataset.enhanced = 'true';
        comparison.querySelector('.comparison-controls').hidden = false;
        const updateComparison = () => {
            comparison.querySelector('.comparison-stage').style.setProperty('--split', range.value + '%');
            range.setAttribute('aria-valuetext', range.value + ' percent of before photo visible');
        };
        range.addEventListener('input', updateComparison);
        window.addEventListener('pageshow', updateComparison);
        updateComparison();
    }

    // Keep FAQ behavior and all existing gallery photos, with modal focus handling.
    const details = [...document.querySelectorAll('.faq-list details')];
    details.forEach(detail => detail.addEventListener('toggle', () => {
        if (detail.open) details.forEach(other => { if (other !== detail) other.open = false; });
    }));
    const images = [...document.querySelectorAll('.results-gallery img, .vehicle-gallery img')];
    if (!images.length) return;
    const viewer = document.createElement('div');
    viewer.className = 'gallery-lightbox'; viewer.hidden = true;
    viewer.setAttribute('role', 'dialog'); viewer.setAttribute('aria-modal', 'true');
    viewer.setAttribute('aria-label', 'Detailing photo viewer');
    viewer.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close image">×</button><button class="lightbox-prev" type="button" aria-label="Previous image">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="lightbox-next" type="button" aria-label="Next image">›</button><div class="lightbox-count" aria-live="polite"></div>';
    document.body.appendChild(viewer);
    let active = 0, previousFocus;
    const buttons = [...viewer.querySelectorAll('button')];
    const background = [header, main, footer, quickBooking];
    const show = index => {
        active = (index + images.length) % images.length;
        const source = images[active];
        viewer.querySelector('img').src = source.dataset.full || source.currentSrc || source.src;
        viewer.querySelector('img').alt = source.alt;
        viewer.querySelector('figcaption').textContent = source.alt;
        viewer.querySelector('.lightbox-count').textContent = `${active + 1} / ${images.length}`;
    };
    const close = () => {
        viewer.hidden = true; document.body.classList.remove('lightbox-open');
        background.forEach(el => { if (el) el.inert = false; });
        previousFocus?.focus();
    };
    images.forEach((image, index) => {
        image.tabIndex = 0; image.setAttribute('role', 'button');
        image.setAttribute('aria-label', 'View larger image: ' + image.alt);
        image.addEventListener('click', () => {
            previousFocus = image; show(index); viewer.hidden = false;
            background.forEach(el => { if (el) el.inert = true; });
            document.body.classList.add('lightbox-open'); buttons[0].focus();
        });
        image.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); image.click(); }
        });
    });
    buttons[0].addEventListener('click', close);
    buttons[1].addEventListener('click', () => show(active - 1));
    buttons[2].addEventListener('click', () => show(active + 1));
    viewer.addEventListener('click', event => { if (event.target === viewer) close(); });
    viewer.addEventListener('keydown', event => {
        if (event.key === 'Escape') close();
        if (event.key === 'ArrowLeft') show(active - 1);
        if (event.key === 'ArrowRight') show(active + 1);
        trapFocus(event, buttons);
    });
});
