/* ==================================================
   SUSTAINEXECOM
   ENVIRONMENTAL RESEARCH ENGINE
================================================== */

"use strict";

(() => {

    let laws = [];
    let caseStudies = [];

    const get = id => document.getElementById(id);


    /* SAFE HTML CONTENT */

    function escapeHTML(value) {

        return String(value ?? "").replace(
            /[&<>"']/g,
            character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            })[character]
        );

    }


    function safeURL(value) {

        try {

            const url = new URL(value);

            return url.protocol === "https:"
                ? escapeHTML(url.href)
                : "#";

        } catch {

            return "#";

        }

    }


    function safeImage(value) {

        return /^assets\/images\/case-studies\/[a-z0-9-]+\.webp$/i
            .test(value)
            ? escapeHTML(value)
            : "";

    }


    /* FETCH AND VALIDATE */

    async function fetchResearchData(path, requiredFields) {

        const response = await fetch(path);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${path}`);
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error(`Invalid dataset: ${path}`);
        }

        const ids = new Set();

        data.forEach(item => {

            if (
                !item ||
                requiredFields.some(field => !(field in item)) ||
                ids.has(item.id)
            ) {
                throw new Error(`Invalid research record: ${path}`);
            }

            ids.add(item.id);

        });

        return data;

    }


    /* SEARCH ENGINE */

    function matchesSearch(item, query) {

        return Object.values(item)
            .flat()
            .join(" ")
            .toLowerCase()
            .includes(query.trim().toLowerCase());

    }


    function createList(items) {

        return items.map(item =>
            `<li>${escapeHTML(item)}</li>`
        ).join("");

    }


    /* LAW CARD TEMPLATE */

    function createLawCard(law) {

        return `
            <article class="research-card law-card">

                <div class="research-card-top">

                    <span class="research-year">
                        ${escapeHTML(law.year)}
                    </span>

                    <span class="badge">
                        ${escapeHTML(law.jurisdiction)}
                    </span>

                </div>

                <span class="research-category">
                    ${escapeHTML(law.category)}
                </span>

                <h3>${escapeHTML(law.title)}</h3>

                <p class="research-type">
                    ${escapeHTML(law.type)}
                </p>

                <p class="research-description">
                    ${escapeHTML(law.objective)}
                </p>

                <details class="research-details">

                    <summary>Explore Key Provisions</summary>

                    <div class="research-details-body">

                        <ul>
                            ${createList(law.provisions)}
                        </ul>

                        <h4>Retail Relevance</h4>

                        <p>
                            ${escapeHTML(law.retailRelevance)}
                        </p>

                    </div>

                </details>

                <a class="research-source"
                   href="${safeURL(law.url)}"
                   target="_blank"
                   rel="noopener noreferrer">

                    Official Reference
                    <span aria-hidden="true">↗</span>

                </a>

                <small class="research-source-name">
                    ${escapeHTML(law.source)}
                </small>

            </article>
        `;

    }


    /* LAW FILTERING */

    function renderLaws() {

        const query = get("law-search").value;

        const jurisdiction = get("law-jurisdiction").value;

        const filtered = laws.filter(law => {

            const jurisdictionMatches =
                jurisdiction === "all" ||
                law.jurisdiction === jurisdiction;

            return jurisdictionMatches &&
                matchesSearch(law, query);

        });

        get("law-result-count").textContent =
            `Showing ${filtered.length} of ${laws.length} records`;

        get("laws-grid").innerHTML = filtered.length

            ? filtered.map(createLawCard).join("")

            : `<p class="research-empty">
                No environmental laws match your search.
               </p>`;

    }


    /* ENVIRONMENTAL GOVERNANCE TIMELINE */

    function renderTimeline() {

        const sortedLaws = [...laws].sort(
            (a, b) => a.year - b.year
        );

        get("law-timeline").innerHTML = sortedLaws.map(law => `

            <li class="timeline-item">

                <span class="timeline-year">
                    ${escapeHTML(law.year)}
                </span>

                <div class="timeline-content">

                    <span class="research-category">
                        ${escapeHTML(law.jurisdiction)}
                    </span>

                    <h3>${escapeHTML(law.title)}</h3>

                    <p>${escapeHTML(law.category)}</p>

                </div>

            </li>

        `).join("");

    }


    /* LAW STATISTICS */

    function updateLawStatistics() {

        get("research-total-laws").textContent = laws.length;

        get("research-indian-laws").textContent =
            laws.filter(law =>
                law.jurisdiction === "India"
            ).length;

        get("research-global-laws").textContent =
            laws.filter(law =>
                law.jurisdiction === "International"
            ).length;

    }


    /* CASE STUDY CARD TEMPLATE */

    function createCaseCard(study) {

        return `
            <article class="research-card case-card">

                <figure class="case-image">

                    <img
                        src="${safeImage(study.image)}"
                        alt="Illustrative image for ${escapeHTML(study.title)}"
                        width="1000"
                        height="750"
                        loading="lazy"
                        decoding="async"
                    >

                    <figcaption>
                        Illustrative image
                    </figcaption>

                </figure>

                <div class="case-card-body">

                    <div class="research-card-top">

                        <span class="badge">
                            ${escapeHTML(study.category)}
                        </span>

                        <span class="case-location">
                            ${escapeHTML(study.location)}
                        </span>

                    </div>

                    <h3>${escapeHTML(study.title)}</h3>

                    <div class="case-highlight">

                        <strong>
                            ${escapeHTML(study.highlight)}
                        </strong>

                        <small>
                            ${escapeHTML(study.highlightLabel)}
                        </small>

                    </div>

                    <h4>Environmental Challenge</h4>

                    <p>${escapeHTML(study.challenge)}</p>

                    <h4>Implemented Solution</h4>

                    <p>${escapeHTML(study.solution)}</p>

                    <details class="research-details">

                        <summary>Outcomes and Lessons</summary>

                        <div class="research-details-body">

                            <h4>Documented Outcome</h4>

                            <p>${escapeHTML(study.outcome)}</p>

                            <h4>Key Lessons</h4>

                            <ul>
                                ${createList(study.lessons)}
                            </ul>

                        </div>

                    </details>

                    <a class="research-source"
                       href="${safeURL(study.url)}"
                       target="_blank"
                       rel="noopener noreferrer">

                        Read Source
                        <span aria-hidden="true">↗</span>

                    </a>

                    <small class="research-source-name">
                        ${escapeHTML(study.source)}
                    </small>

                </div>

            </article>
        `;

    }


    /* CASE STUDY FILTERS */

    function populateCaseCategories() {

        const select = get("case-category");

        const categories = [
            ...new Set(caseStudies.map(study => study.category))
        ].sort();

        select.replaceChildren();

        const allOption = new Option("All Categories", "all");

        select.add(allOption);

        categories.forEach(category => {

            select.add(new Option(category, category));

        });

    }


    function renderCaseStudies() {

        const query = get("case-search").value;

        const category = get("case-category").value;

        const filtered = caseStudies.filter(study => {

            const categoryMatches =
                category === "all" ||
                study.category === category;

            return categoryMatches &&
                matchesSearch(study, query);

        });

        get("case-result-count").textContent =
            `Showing ${filtered.length} of ${caseStudies.length} case studies`;

        get("cases-grid").innerHTML = filtered.length

            ? filtered.map(createCaseCard).join("")

            : `<p class="research-empty">
                No case studies match your search.
               </p>`;

        get("cases-grid")
            .querySelectorAll("img")
            .forEach(image => {

                image.addEventListener("error", () => {

                    image.hidden = true;

                    image.parentElement.classList.add(
                        "case-image-unavailable"
                    );

                }, { once: true });

                if (image.complete && !image.naturalWidth) {

                    image.hidden = true;

                    image.parentElement.classList.add(
                        "case-image-unavailable"
                    );

                }

            });

    }


    /* INDEPENDENT LAW INITIALIZATION */

    async function initializeLaws() {

        const requiredIds = [
            "law-search",
            "law-jurisdiction",
            "law-result-count",
            "laws-grid",
            "law-timeline",
            "research-total-laws",
            "research-indian-laws",
            "research-global-laws"
        ];

        const missing = requiredIds.filter(id => !get(id));

        if (missing.length) {

            console.error("Missing law elements:", missing);

            return;

        }

        try {

            laws = await fetchResearchData(
                "assets/data/environmental-laws.json",
                [
                    "id", "title", "year", "jurisdiction",
                    "type", "category", "objective",
                    "provisions", "retailRelevance",
                    "source", "url"
                ]
            );

            if (laws.some(law =>
                !Array.isArray(law.provisions) ||
                !Number.isInteger(law.year)
            )) {
                throw new Error("Invalid law provisions or year.");
            }

            get("law-search").addEventListener(
                "input",
                renderLaws
            );

            get("law-jurisdiction").addEventListener(
                "change",
                renderLaws
            );

            updateLawStatistics();

            renderLaws();

            renderTimeline();

            console.info("Environmental laws initialized.");

        } catch (error) {

            console.error("Environmental laws error:", error);

            get("laws-grid").textContent =
                "Unable to load environmental laws.";

        }

    }


    /* INDEPENDENT CASE STUDY INITIALIZATION */

    async function initializeCaseStudies() {

        const requiredIds = [
            "case-search",
            "case-category",
            "case-result-count",
            "cases-grid"
        ];

        const missing = requiredIds.filter(id => !get(id));

        if (missing.length) {

            console.error("Missing case study elements:", missing);

            return;

        }

        try {

            caseStudies = await fetchResearchData(
                "assets/data/case-studies.json",
                [
                    "id", "title", "location", "category",
                    "image", "challenge", "solution",
                    "highlight", "highlightLabel",
                    "outcome", "lessons", "source", "url"
                ]
            );

            if (caseStudies.some(study =>
                !Array.isArray(study.lessons)
            )) {
                throw new Error("Invalid case study lessons.");
            }

            populateCaseCategories();

            get("case-search").addEventListener(
                "input",
                renderCaseStudies
            );

            get("case-category").addEventListener(
                "change",
                renderCaseStudies
            );

            renderCaseStudies();

            console.info("Environmental case studies initialized.");

        } catch (error) {

            console.error("Case study error:", error);

            get("cases-grid").textContent =
                "Unable to load environmental case studies.";

        }

    }


    /* INITIALIZATION */

    document.addEventListener("DOMContentLoaded", () => {

        if (get("environmental-laws")) {
            initializeLaws();
        }

        if (get("case-studies")) {
            initializeCaseStudies();
        }

    });

})();