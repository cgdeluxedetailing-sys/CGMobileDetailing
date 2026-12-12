document.addEventListener("DOMContentLoaded", () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loader = document.querySelector(".page-loader");
    const menuButton = document.querySelector(".menu-toggle");
    const mobileMenu = document.querySelector(".mobile-menu");
    const mobileLinks = document.querySelectorAll(".mobile-menu a");
    const header = document.querySelector(".site-header");
    const revealElements = document.querySelectorAll(".reveal");
    const heroImage = document.querySelector(".hero-backdrop");

    // Cinematic loader
    window.addEventListener("load", () => {
        if (!loader) return;
        window.setTimeout(() => loader.classList.add("hidden"), reduceMotion ? 0 : 850);
    });

    // Accessible mobile navigation
    const closeMobileMenu = () => {
        if (!mobileMenu) return;
        mobileMenu.classList.remove("open");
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
            menuButton.setAttribute("aria-expanded", String(isOpen));
            menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
        });
        mobileLinks.forEach(link => link.addEventListener("click", closeMobileMenu));
        window.addEventListener("resize", () => {
            if (window.innerWidth > 1000) closeMobileMenu();
        });
        document.addEventListener("keydown", event => {
            if (event.key === "Escape") closeMobileMenu();
        });
    }

    // Scroll-triggered reveals with gentle stagger for grouped content
    if ("IntersectionObserver" in window) {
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
});
