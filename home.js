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
    header.querySelector('.brand').addEventListener('click', () => setMenu(false));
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
        // Horizontal dragging enhances the photo itself; the native range remains
        // the keyboard and assistive-technology control. Vertical touch scrolling is retained.
        const stage = comparison.querySelector('.comparison-stage');
        stage.querySelectorAll('img').forEach(image => { image.draggable = false; });
        let pointerId = null;
        const moveComparison = event => {
            const rect = stage.getBoundingClientRect();
            if (!rect.width) return;
            range.value = String(Math.round(Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100))));
            updateComparison();
        };
        stage.addEventListener('pointerdown', event => {
            if (!event.isPrimary || event.button !== 0) return;
            pointerId = event.pointerId;
            stage.setPointerCapture(pointerId);
            moveComparison(event);
        });
        stage.addEventListener('pointermove', event => {
            if (event.pointerId === pointerId) moveComparison(event);
        });
        const endComparison = event => {
            if (event.pointerId !== pointerId) return;
            if (stage.hasPointerCapture(pointerId)) stage.releasePointerCapture(pointerId);
            pointerId = null;
        };
        stage.addEventListener('pointerup', endComparison);
        stage.addEventListener('pointercancel', endComparison);
        stage.addEventListener('lostpointercapture', () => { pointerId = null; });
    }

    // Optional guidance uses the existing service links; no contact details are collected here.
    const finder = document.querySelector('.detail-finder');
    if (finder) {
        const services = {
            showroom: ['Showroom Package', 'Interior and exterior care, iron and tar removal, plus hand wax or paint sealant.', '$427', '3ERQLOR2FJU225FZSK3HXTOD', 'View Showroom appointments'],
            interior: ['Full Interior Detail', 'Focused care for a cabin that needs a proper refresh.', 'From $185', 'QRHCEUZNEHRJYEJKGIQLNVP4', 'View Interior appointments'],
            exterior: ['Full Exterior Detail', 'Focused exterior care for a cleaner, sharper finish.', 'From $135', '5NWSJYHGN25BPZDH3TYJ3RZP', 'View Exterior appointments'],
            presale: ['Presale Detail Package', 'Present your vehicle properly before sale.', 'From $377', 'UZTNVHE2IVPF6RAFAPEDXRQQ', 'View Presale appointments'],
            ceramic: ['Ceramic Coating', 'Explore paint protection and discuss the preparation your vehicle needs.', 'From $997', '4ZTKRYKTDI6QQLCDJFJASRHL', 'View Ceramic appointments'],
            valet: ['Ultra Valet', 'Explore an interior and exterior valet for your vehicle.', 'From $290', 'PHLGCYRSJML54WTJJX42PKY3', 'View Ultra Valet appointments'],
            advice: ['Let’s talk about your car.', 'Tell us about your vehicle, its condition and what you’d like to achieve. We can help you choose.', '0436 288 675', null, 'Call CG for advice']
        };
        const dropoff = {
            showroom: ['$405', 'FMLHV2O46EMBER3SK67M37LQ'],
            interior: ['$165', 'RC52Q2DLTCJC5NB26PZ7ZVR2'],
            exterior: ['$125', 'PRH7KV7B2VV4CBZBUTLLUHWA'],
            presale: ['$360', '7IKD3WJAVJNXZADISY3WE324'],
            ceramic: ['$950', '4JY6SPUSU5FDPBHZOVYCCFDD'],
            valet: ['$250', 'RRJXLCBTDQ4NAVPMI57MANOZ']
        };
        const choice = finder.querySelector('#detail-priority');
        const location = finder.querySelector('#detail-location');
        const link = finder.querySelector('#finder-book');
        const updateFinder = () => {
            const [name, description, mobilePrice, mobileService, action] = services[choice.value];
            const isDropoff = location.value === 'dropoff' && choice.value !== 'advice';
            const [price, service] = isDropoff ? dropoff[choice.value] : [mobilePrice, mobileService];
            finder.querySelector('#finder-name').textContent = name;
            finder.querySelector('#finder-description').textContent = description;
            finder.querySelector('#finder-price').textContent = price + (service ? (isDropoff ? ' · Drop-off in Sale' : ' · Mobile service') : '');
            link.textContent = service ? (isDropoff ? 'View drop-off appointments' : action) : action;
            link.href = service ? 'https://book.squareup.com/appointments/6gp7r1n2oogeyd/location/LA8QSYT1S3P4X/services/' + service : 'tel:0436288675';
            if (service) link.target = '_blank'; else link.removeAttribute('target');
        };
        choice.addEventListener('change', updateFinder);
        location.addEventListener('change', updateFinder);
        window.addEventListener('pageshow', updateFinder);
        updateFinder();
        finder.hidden = false;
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
