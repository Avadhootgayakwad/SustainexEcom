/* ==================================================
   SUSTAINEXECOM
   SHARED NAVIGATION AND FOOTER COMPONENTS
================================================== */

"use strict";


/* Website navigation configuration */

const navigationPages = [
    { name: "Home", url: "index.html" },
    { name: "EcoProjects", url: "projects.html" },
    { name: "EcoSteps", url: "ecosteps.html" },
    { name: "EcoLabs", url: "ecolabs.html" },
    { name: "EcoVision", url: "ecovision.html" },
    { name: "EcoLinks", url: "ecolinks.html" }
];


/* Detect current website page */

function getCurrentPage() {

    const pathname = window.location.pathname;

    return pathname.split("/").pop() || "index.html";

}


/* Reusable brand component */

function createBrand() {

    return `
        <a href="index.html"
           class="brand"
           aria-label="SustainexEcom home">

            <img
                src="assets/images/branding/logo.svg"
                alt=""
                class="brand-logo"
                width="48"
                height="48"
            >

            <div class="brand-text">

                <span class="brand-name">
                    Sustainex<span>Ecom</span>
                </span>

                <span class="brand-tagline">
                    Rethink. Reuse. Restore.
                </span>

            </div>

        </a>
    `;

}


/* Generate navigation links */

function createNavigationLinks() {

    const currentPage = getCurrentPage();

    return navigationPages.map(page => {

        const isActive = currentPage === page.url;

        return `
            <li>
                <a
                    href="${page.url}"
                    class="nav-link ${isActive ? "active" : ""}"
                    ${isActive ? 'aria-current="page"' : ""}
                >
                    ${page.name}
                </a>
            </li>
        `;

    }).join("");

}


/* Render global header */

function renderHeader() {

    const header = document.getElementById("site-header");

    if (!header) return;

    header.innerHTML = `

        <a href="#main-content" class="skip-link">
            Skip to main content
        </a>

        <div class="site-header">

            <div class="container">

                <nav class="navbar"
                     aria-label="Main navigation">

                    ${createBrand()}

                    <ul class="nav-menu" id="nav-menu">

                        ${createNavigationLinks()}

                    </ul>

                    <div class="nav-actions">

                        <a href="ecosteps.html"
                           class="btn btn-primary nav-cta">

                            Take Action

                        </a>

                        <button
                            type="button"
                            class="menu-toggle"
                            id="menu-toggle"
                            aria-label="Open navigation menu"
                            aria-expanded="false"
                            aria-controls="nav-menu"
                        >

                            <span></span>
                            <span></span>
                            <span></span>

                        </button>

                    </div>

                </nav>

            </div>

        </div>
    `;

}


/* Render global footer */

function renderFooter() {

    const footer = document.getElementById("site-footer");

    if (!footer) return;

    const currentYear = new Date().getFullYear();

    footer.innerHTML = `

        <div class="site-footer">

            <div class="container">

                <div class="footer-shell">

                    <div class="footer-grid">

                        <div class="footer-about">

                            ${createBrand()}

                            <p>
                                SustainexEcom is an environmental
                                education platform dedicated to
                                sustainable retail, responsible
                                consumption and a healthier planet.
                            </p>

                        </div>

                        <div class="footer-column">

                            <h3>Explore</h3>

                            <ul class="footer-links">

                                <li>
                                    <a href="index.html">Home</a>
                                </li>

                                <li>
                                    <a href="projects.html">
                                        EcoProjects
                                    </a>
                                </li>

                                <li>
                                    <a href="ecosteps.html">
                                        EcoSteps
                                    </a>
                                </li>

                                <li>
                                    <a href="ecolabs.html">
                                        EcoLabs
                                    </a>
                                </li>

                            </ul>

                        </div>

                        <div class="footer-column">

                            <h3>Discover</h3>

                            <ul class="footer-links">

                                <li>
                                    <a href="ecovision.html">
                                        EcoVision
                                    </a>
                                </li>

                                <li>
                                    <a href="ecolinks.html">
                                        EcoLinks
                                    </a>
                                </li>

                                <li>
                                    <a href="projects.html#environmental-laws">
                                        Environmental Laws
                                    </a>
                                </li>

                                <li>
                                    <a href="projects.html#case-studies">
                                        Case Studies
                                    </a>
                                </li>

                            </ul>

                        </div>

                        <div class="footer-column">

                            <h3>Global Resources</h3>

                            <ul class="footer-links">

                                <li>
                                    <a
                                        href="https://www.unep.org/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        United Nations Environment
                                    </a>
                                </li>

                                <li>
                                    <a
                                        href="https://unfccc.int/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        UN Climate Change
                                    </a>
                                </li>

                                <li>
                                    <a
                                        href="https://cpcb.nic.in/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        CPCB India
                                    </a>
                                </li>

                                <li>
                                    <a
                                        href="https://ourworldindata.org/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Our World in Data
                                    </a>
                                </li>

                            </ul>

                        </div>

                    </div>

                    <div class="footer-message">

                        <div class="footer-message-icon"
                             aria-hidden="true">

                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="1.8"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            >

                                <path d="M20 4c-9 0-15 4-15 11a5 5 0 0 0 5 5c7 0 11-6 10-16Z"/>

                                <path d="M4 21 15 10"/>

                            </svg>

                        </div>

                        <div>

                            <h3>
                                A Better Tomorrow Begins Today.
                            </h3>

                            <p>
                                Every responsible choice contributes
                                to a more sustainable future.
                                Learn consciously. Consume responsibly.
                            </p>

                        </div>

                    </div>
<div class="footer-transparency">

    <h3>Image &amp; Content Transparency</h3>

    <p>
        SustainexEcom uses sourced photographs,
        scientific graphics and AI-generated conceptual
        illustrations for environmental education.
        Illustrative visuals are not documentary evidence
        of specific locations, events or scientific results.
    </p>

    <p>
        Image attribution, source information and
        modification details are maintained in our
        <a href="https://github.com/Avadhootgayakwad/SustainexEcom/blob/main/docs/image-credits.md"
           target="_blank"
           rel="noopener noreferrer">
            Image Credits
        </a>.
    </p>

</div>
                    <div class="footer-bottom">

                        <p>
                            &copy; ${currentYear} SustainexEcom.
                            An environmental education initiative.
                        </p>

                        <p>
                            Designed and developed by
                            <span class="footer-credit">
                                Avadhoot Gayakwad
                            </span>
                        </p>

                    </div>

                </div>

            </div>

        </div>
    `;

}


/* Mobile navigation functionality */

function initializeMobileNavigation() {

    const toggle = document.getElementById("menu-toggle");

    const menu = document.getElementById("nav-menu");

    if (!toggle || !menu) return;


    function setMenuState(isOpen) {

        menu.classList.toggle("is-open", isOpen);

        toggle.classList.toggle("is-open", isOpen);

        toggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        toggle.setAttribute(
            "aria-label",
            isOpen
                ? "Close navigation menu"
                : "Open navigation menu"
        );

    }


    /* Toggle mobile navigation */

    toggle.addEventListener("click", () => {

        const isOpen = menu.classList.contains("is-open");

        setMenuState(!isOpen);

    });


    /* Close after selecting a page */

    menu.querySelectorAll(".nav-link").forEach(link => {

        link.addEventListener("click", () => {

            setMenuState(false);

        });

    });


    /* Close when clicking outside navigation */

    document.addEventListener("click", event => {

        if (
            !menu.contains(event.target) &&
            !toggle.contains(event.target)
        ) {

            setMenuState(false);

        }

    });


    /* Escape key support */

    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            menu.classList.contains("is-open")
        ) {

            setMenuState(false);

            toggle.focus();

        }

    });


    /* Reset menu when switching to desktop */

    const desktopMedia = window.matchMedia(
        "(min-width: 1101px)"
    );

    desktopMedia.addEventListener("change", event => {

        if (event.matches) {

            setMenuState(false);

        }

    });

}


/* Initialize shared components */

document.addEventListener("DOMContentLoaded", () => {

    renderHeader();

    renderFooter();

    initializeMobileNavigation();

});