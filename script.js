document.addEventListener("DOMContentLoaded", () => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motion.matches;
    motion.addEventListener("change", e => { reduceMotion = e.matches; if (e.matches) document.querySelectorAll(".hero-backdrop").forEach(el => el.style.transform = "none"); });
    const menuButton = document.querySelector(".menu-toggle");
    const mobileMenu = document.querySelector(".mobile-menu");
    const mobileLinks = document.querySelectorAll(".mobile-menu a");
    const header = document.querySelector(".site-header");
    const revealElements = document.querySelectorAll(".reveal");
    const heroImage = document.querySelector(".hero-backdrop");



    const menuBackground = [...document.querySelectorAll('main, footer, .mobile-booking, .floating-book')];
    const setBackgroundInert = open => menuBackground.forEach(el => { el.inert = open; });
    // Accessible mobile navigation
    const closeMobileMenu = () => {
        if (!mobileMenu) return;
        mobileMenu.classList.remove("open");
        setBackgroundInert(false);
        document.body.classList.remove("menu-open");
        if (menuButton) {
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Open menu");
        }
    };
    if (menuButton && mobileMenu) {
        menuButton.addEventListener("click", () => {
            const isOpen = mobileMenu.classList.toggle("open");
            document.body.classList.toggle("menu-open", isOpen);
            setBackgroundInert(isOpen);
            if (isOpen) requestAnimationFrame(() => { if (mobileMenu.classList.contains("open")) mobileMenu.querySelector("a")?.focus(); });
            menuButton.setAttribute("aria-expanded", String(isOpen));
            menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
        });
        mobileLinks.forEach(link => link.addEventListener("click", closeMobileMenu));
        window.addEventListener("resize", () => {
            if (window.innerWidth > 1000) closeMobileMenu();
        });
        document.addEventListener("keydown", event => {
            if (!mobileMenu.classList.contains("open")) return;
            if (event.key === "Escape") { closeMobileMenu(); menuButton.focus(); }
            if (event.key === "Tab") {
                const items = [menuButton, ...mobileLinks];
                if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1).focus(); }
                else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0].focus(); }
            }
        });
    }

    // Scroll-triggered reveals with gentle stagger for grouped content
    if (!reduceMotion && "IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const siblings = entry.target.parentElement
                    ? [...entry.target.parentElement.querySelectorAll(":scope > .reveal")]
                    : [];
                const index = siblings.indexOf(entry.target);
                if (index >= 0) entry.target.style.transitionDelay = Math.min(index * 90, 360) + "ms";
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -45px 0px" });
        revealElements.forEach(element => revealObserver.observe(element));
    } else {
        revealElements.forEach(element => element.classList.add("visible"));
    }

    // Floating navigation + page progress + restrained hero parallax
    let ticking = false;
    const updateScrollEffects = () => {
        const scrollY = window.scrollY || 0;
        if (header) header.classList.toggle("is-scrolled", scrollY > 55);
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        document.documentElement.style.setProperty("--scroll-progress",
            scrollable > 0 ? Math.min(scrollY / scrollable, 1) : 0);
        if (!reduceMotion && heroImage && scrollY < window.innerHeight * 1.2) {
            heroImage.style.setProperty("--hero-shift", (scrollY * 0.12) + "px");
            heroImage.style.transform = "translate3d(0," + (scrollY * 0.12) + "px,0) scale(1.04)";
        }
        ticking = false;
    };
    updateScrollEffects();
    window.addEventListener("scroll", () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(updateScrollEffects);
    }, { passive: true });

    // Service-row hover accent
    document.querySelectorAll(".service-row").forEach(row => {
        row.addEventListener("mouseenter", () => row.classList.add("is-hovered"));
        row.addEventListener("mouseleave", () => row.classList.remove("is-hovered"));
    });

    // FAQ: only one open at a time
    const faqDetails = document.querySelectorAll(".faq-list details");
    faqDetails.forEach(detail => detail.addEventListener("toggle", () => {
        if (!detail.open) return;
        faqDetails.forEach(other => {
            if (other !== detail) other.removeAttribute("open");
        });
    }));

    // Smooth internal navigation
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener("click", event => {
            const targetId = link.getAttribute("href");
            if (!targetId || targetId === "#") return;
            const target = document.querySelector(targetId);
            if (!target) return;
            event.preventDefault();
            target.scrollIntoView({
                behavior: reduceMotion ? "auto" : "smooth",
                block: "start"
            });
            history.replaceState(null, "", targetId);
        });
    });

    // Full-screen project gallery
    const galleryImages = [...document.querySelectorAll(".results-gallery img, .vehicle-gallery img")];
    if (galleryImages.length) {
        const lightbox = document.createElement("div");
        lightbox.className = "gallery-lightbox";
        lightbox.setAttribute("role", "dialog");
        lightbox.setAttribute("aria-modal", "true");
        lightbox.setAttribute("aria-label", "Detailing photo viewer");
        lightbox.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close image">×</button><button class="lightbox-prev" type="button" aria-label="Previous image">←</button><figure><img alt=""><figcaption></figcaption></figure><button class="lightbox-next" type="button" aria-label="Next image">→</button><div class="lightbox-count"></div>';
        document.body.appendChild(lightbox);
        const lightboxImage = lightbox.querySelector("img");
        const lightboxCaption = lightbox.querySelector("figcaption");
        const lightboxCount = lightbox.querySelector(".lightbox-count");
        const closeButton = lightbox.querySelector(".lightbox-close");
        let activeImage = 0;
        let lastFocused = null;
        const showImage = index => {
            activeImage = (index + galleryImages.length) % galleryImages.length;
            const source = galleryImages[activeImage];
            lightboxImage.src = source.currentSrc || source.src;
            lightboxImage.alt = source.alt || "CG Mobile Detailing project";
            lightboxCaption.textContent = source.alt || "CG Mobile Detailing";
            lightboxCount.textContent = String(activeImage + 1).padStart(2, "0") + " / " + String(galleryImages.length).padStart(2, "0");
        };
        const closeLightbox = () => {
            lightbox.classList.remove("open");
            document.body.classList.remove("lightbox-open");
            if (lastFocused) lastFocused.focus();
        };
        galleryImages.forEach((image, index) => {
            image.setAttribute("tabindex", "0");
            image.setAttribute("role", "button");
            image.setAttribute("aria-label", "View larger image: " + (image.alt || "Detailing project"));
            image.addEventListener("click", () => {
                lastFocused = image;
                showImage(index);
                lightbox.classList.add("open");
                document.body.classList.add("lightbox-open");
                closeButton.focus();
            });
            image.addEventListener("keydown", event => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    image.click();
                }
            });
        });
        closeButton.addEventListener("click", closeLightbox);
        lightbox.querySelector(".lightbox-prev").addEventListener("click", () => showImage(activeImage - 1));
        lightbox.querySelector(".lightbox-next").addEventListener("click", () => showImage(activeImage + 1));
        lightbox.addEventListener("click", event => {
            if (event.target === lightbox) closeLightbox();
        });
        document.addEventListener("keydown", event => {
            if (!lightbox.classList.contains("open")) return;
            if (event.key === "Escape") closeLightbox();
            if (event.key === "ArrowLeft") showImage(activeImage - 1);
            if (event.key === "ArrowRight") showImage(activeImage + 1);
        });
    }

});
