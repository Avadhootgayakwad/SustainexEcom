
/* ==========================================================
   SUSTAINEXECOM
   ECOVISION - ENVIRONMENTAL VISUAL INTELLIGENCE

   Module: Dynamic Gallery Engine
   Architecture: Data-driven frontend
   Technologies: JavaScript ES6+, Fetch API, DOM API
========================================================== */

(() => {

    "use strict";


    /* ======================================================
       01. APPLICATION CONFIGURATION
    ====================================================== */

    const CONFIG = Object.freeze({

        dataPath: "assets/data/gallery.json",

        imageDirectory: "assets/images/ecovision/",

        categories: Object.freeze({

            pollution: "Environmental Pollution",

            climate: "Climate Change",

            biodiversity: "Nature and Biodiversity",

            innovation: "Sustainable Innovations",

            circular: "Circular Economy",

            action: "Environmental Action"

        }),

        sdgs: Object.freeze({

            1: "No Poverty",

            2: "Zero Hunger",

            3: "Good Health and Well-being",

            4: "Quality Education",

            5: "Gender Equality",

            6: "Clean Water and Sanitation",

            7: "Affordable and Clean Energy",

            8: "Decent Work and Economic Growth",

            9: "Industry, Innovation and Infrastructure",

            10: "Reduced Inequalities",

            11: "Sustainable Cities and Communities",

            12: "Responsible Consumption and Production",

            13: "Climate Action",

            14: "Life Below Water",

            15: "Life on Land",

            16: "Peace, Justice and Strong Institutions",

            17: "Partnerships for the Goals"

        })

    });


    /* ======================================================
       02. APPLICATION STATE
    ====================================================== */

    const state = {

        records: [],

        visibleRecords: [],

        activeIndex: -1,

        lastFocusedElement: null,

        initialized: false

    };


    /* ======================================================
       03. DOM UTILITIES
    ====================================================== */

    function getElement(id) {

        return document.getElementById(id);

    }


    function createElement(tag, className = "", text = "") {

        const element = document.createElement(tag);

        if (className) {

            element.className = className;

        }

        if (text !== "") {

            element.textContent = String(text);

        }

        return element;

    }


    function setText(id, value) {

        const element = getElement(id);

        if (element) {

            element.textContent = String(value);

        }

    }


    function validText(value) {

        return (
            typeof value === "string" &&
            value.trim().length > 0
        );

    }


    function validTextArray(value) {

        return (
            Array.isArray(value) &&
            value.length > 0 &&
            value.every(validText)
        );

    }


    function validImagePath(value) {

        return (
            typeof value === "string" &&
            /^assets\/images\/ecovision\/[a-z0-9-]+\.webp$/
                .test(value)
        );

    }


    function validExternalUrl(value) {

        try {

            const url = new URL(value);

            return (
                url.protocol === "https:" ||
                url.protocol === "http:"
            );

        } catch {

            return false;

        }

    }


    /* ======================================================
       04. REQUIRED HTML ELEMENT VALIDATION
    ====================================================== */

    function validateInterface() {

        const requiredIds = [

            "vision-total-images",

            "vision-total-categories",

            "vision-total-sdgs",

            "vision-total-actions",

            "vision-loading",

            "vision-gallery-content",

            "vision-gallery-grid",

            "vision-result-count",

            "vision-sdg-grid",

            "vision-search",

            "vision-category",

            "vision-sdg",

            "vision-sort",

            "vision-reset-filters",

            "vision-lightbox"

        ];

        const missing = requiredIds.filter(

            id => !getElement(id)

        );

        if (missing.length > 0) {

            throw new Error(

                `Missing EcoVision elements: ${missing.join(", ")}`

            );

        }

    }


    /* ======================================================
       05. DATASET VALIDATION
    ====================================================== */

    function validateDataset(data) {

        if (!Array.isArray(data) || data.length === 0) {

            throw new Error(

                "Gallery dataset must be a non-empty array."

            );

        }

        const ids = new Set();

        const imagePaths = new Set();

        const requiredTextFields = [

            "id",

            "title",

            "category",

            "image",

            "alt",

            "summary",

            "description",

            "impact",

            "action"

        ];

        data.forEach((record, index) => {

            if (
                !record ||
                typeof record !== "object" ||
                Array.isArray(record)
            ) {

                throw new Error(

                    `Invalid gallery record at index ${index}.`

                );

            }

            requiredTextFields.forEach(field => {

                if (!validText(record[field])) {

                    throw new Error(

                        `Invalid field "${field}" in record ${index + 1}.`

                    );

                }

            });

            if (ids.has(record.id)) {

                throw new Error(

                    `Duplicate gallery ID: ${record.id}`

                );

            }

            ids.add(record.id);

            if (!Object.hasOwn(
                CONFIG.categories,
                record.category
            )) {

                throw new Error(

                    `Invalid category in ${record.id}.`

                );

            }

            if (!validImagePath(record.image)) {

                throw new Error(

                    `Invalid image path in ${record.id}.`

                );

            }

            if (imagePaths.has(record.image)) {

                throw new Error(

                    `Duplicate image path in ${record.id}.`

                );

            }

            imagePaths.add(record.image);

            if (!validTextArray(record.keywords)) {

                throw new Error(

                    `Invalid keywords in ${record.id}.`

                );

            }

            if (

                !Array.isArray(record.sdgs) ||

                record.sdgs.length === 0 ||

                !record.sdgs.every(sdg =>

                    Number.isInteger(sdg) &&

                    sdg >= 1 &&

                    sdg <= 17

                ) ||

                new Set(record.sdgs).size !==
                record.sdgs.length

            ) {

                throw new Error(

                    `Invalid SDG associations in ${record.id}.`

                );

            }

            const attribution = record.attribution;

            if (

                !attribution ||

                typeof attribution !== "object" ||

                Array.isArray(attribution) ||

                !["creator", "sourceUrl", "license"]
                    .every(field =>

                        typeof attribution[field] === "string"

                    )

            ) {

                throw new Error(

                    `Invalid attribution in ${record.id}.`

                );

            }

        });

        return data;

    }


    /* ======================================================
       06. ASYNCHRONOUS DATA LOADING
    ====================================================== */

    async function loadGalleryData() {

        const response = await fetch(CONFIG.dataPath);

        if (!response.ok) {

            throw new Error(

                `Gallery request failed: HTTP ${response.status}`

            );

        }

        const data = await response.json();

        return validateDataset(data);

    }


    /* ======================================================
       07. DASHBOARD ANALYTICS ENGINE
    ====================================================== */

    function calculateStatistics(records) {

        const categories = new Set(

            records.map(record => record.category)

        );

        const sdgs = new Set(

            records.flatMap(record => record.sdgs)

        );

        const actions = records.filter(

            record => validText(record.action)

        ).length;

        return {

            totalImages: records.length,

            totalCategories: categories.size,

            totalSDGs: sdgs.size,

            totalActions: actions

        };

    }


    function updateDashboard(records) {

        const statistics = calculateStatistics(records);

        setText(

            "vision-total-images",

            statistics.totalImages

        );

        setText(

            "vision-total-categories",

            statistics.totalCategories

        );

        setText(

            "vision-total-sdgs",

            statistics.totalSDGs

        );

        setText(

            "vision-total-actions",

            statistics.totalActions

        );

        return statistics;

    }


    /* ======================================================
       08. IMAGE CREATION AND ERROR HANDLING
    ====================================================== */

    function createGalleryImage(record, eager = false) {

        const image = createElement("img");

        image.alt = record.alt;

        image.width = 800;

        image.height = 600;

        image.loading = eager ? "eager" : "lazy";

        image.decoding = "async";

        image.addEventListener("error", () => {

            const fallback = createElement(

                "span",

                "vision-image-fallback",

                `Image unavailable: ${record.alt}`

            );

            image.replaceWith(fallback);

        }, { once: true });

        image.src = record.image;

        return image;

    }


    /* ======================================================
       09. SDG BADGE GENERATOR
    ====================================================== */

    function createSDGBadge(sdg) {

        const badge = createElement(

            "span",

            "vision-sdg-badge",

            `SDG ${sdg}`

        );

        badge.title = CONFIG.sdgs[sdg];

        badge.setAttribute(

            "aria-label",

            `SDG ${sdg}: ${CONFIG.sdgs[sdg]}`

        );

        return badge;

    }


    function createSDGBadges(sdgs) {

        const container = createElement(

            "div",

            "vision-card-sdgs"

        );

        container.setAttribute(

            "aria-label",

            "Related Sustainable Development Goals"

        );

        sdgs.forEach(sdg => {

            container.append(

                createSDGBadge(sdg)

            );

        });

        return container;

    }


    /* ======================================================
       10. IMAGE ATTRIBUTION STATUS
    ====================================================== */

    function hasCompleteAttribution(record) {

    const credit = record.attribution;

    if (
        !credit ||
        !validText(credit.creator) ||
        !validText(credit.license)
    ) {
        return false;
    }

    if (credit.type === "ai-generated") {
        return true;
    }

    return (
        validText(credit.sourceUrl) &&
        validExternalUrl(credit.sourceUrl)
    );

}


    /* ======================================================
       11. LIGHTBOX EVENT INTEGRATION

       The actual lightbox engine will be added in Step 6.
    ====================================================== */

    function requestStoryOpen(recordId, trigger) {

        document.dispatchEvent(

            new CustomEvent("ecovision:open-story", {

                detail: {

                    recordId,

                    trigger

                }

            })

        );

    }


    /* ======================================================
       12. DYNAMIC GALLERY CARD GENERATOR
    ====================================================== */

    function createGalleryCard(record) {

        const card = createElement(

            "article",

            "vision-gallery-card"

        );

        card.dataset.storyId = record.id;

        card.dataset.category = record.category;


        // Image container

        const imageContainer = createElement(

            "div",

            "vision-card-image"

        );

        const imageButton = createElement(

            "button",

            "vision-card-image-button"

        );

        imageButton.type = "button";

        imageButton.disabled = true;

        imageButton.setAttribute(

            "aria-label",

            `View image: ${record.title}`

        );

        imageButton.setAttribute(

            "aria-haspopup",

            "dialog"

        );

        imageButton.addEventListener("click", () => {

            requestStoryOpen(record.id, imageButton);

        });

        imageButton.append(

            createGalleryImage(record)

        );

        imageContainer.append(imageButton);


        // Card content

        const body = createElement(

            "div",

            "vision-card-body"

        );

        const category = createElement(

            "span",

            "vision-category-label",

            CONFIG.categories[record.category]

        );

        const title = createElement(

            "h3",

            "vision-card-title",

            record.title

        );

        const summary = createElement(

            "p",

            "vision-card-summary",

            record.summary

        );

        const sdgs = createSDGBadges(record.sdgs);


        // Card footer

        const footer = createElement(

            "div",

            "vision-card-footer"

        );

        const detailsButton = createElement(

            "button",

            "vision-details-button",

            "Explore Story"

        );

        detailsButton.type = "button";

        detailsButton.disabled = true;

        detailsButton.setAttribute(

            "aria-haspopup",

            "dialog"

        );

        detailsButton.setAttribute(

            "aria-label",

            `Explore story: ${record.title}`

        );

        detailsButton.addEventListener("click", () => {

            requestStoryOpen(record.id, detailsButton);

        });

        const identifier = createElement(

            "span",

            "vision-card-id",

            record.id

        );

        footer.append(

            detailsButton,

            identifier

        );

        body.append(

            category,

            title,

            summary,

            sdgs,

            footer

        );

        card.append(

            imageContainer,

            body

        );

        return card;

    }


    /* ======================================================
       13. EMPTY RESULT STATE
    ====================================================== */

    function createEmptyState() {

        const container = createElement(

            "div",

            "vision-empty-state"

        );

        const title = createElement(

            "h3",

            "",

            "No environmental stories found"

        );

        const message = createElement(

            "p",

            "",

            "Try changing your search or selected filters."

        );

        container.append(title, message);

        return container;

    }


    /* ======================================================
       14. GALLERY RENDERING ENGINE
    ====================================================== */

    function renderGallery(records) {

        const grid = getElement("vision-gallery-grid");

        state.visibleRecords = [...records];

        grid.replaceChildren();

        if (records.length === 0) {

            grid.append(createEmptyState());

        } else {

            const fragment =

                document.createDocumentFragment();

            records.forEach(record => {

                fragment.append(

                    createGalleryCard(record)

                );

            });

            grid.append(fragment);

        }

        setText(

            "vision-result-count",

            `Showing ${records.length} of ` +

            `${state.records.length} stories`

        );

        document.dispatchEvent(

            new CustomEvent("ecovision:gallery-rendered", {

                detail: {

                    count: records.length

                }

            })

        );

    }


    /* ======================================================
       15. SDG DISTRIBUTION ANALYTICS
    ====================================================== */

    function calculateSDGDistribution(records) {

        const distribution = new Map();

        records.forEach(record => {

            record.sdgs.forEach(sdg => {

                distribution.set(

                    sdg,

                    (distribution.get(sdg) || 0) + 1

                );

            });

        });

        return [...distribution.entries()]

            .sort((first, second) =>

                first[0] - second[0]

            );

    }


    /* ======================================================
       16. SDG VISUALIZATION CARD
    ====================================================== */

    function createSDGCard(sdg, count, total) {

        const card = createElement(

            "article",

            "vision-sdg-card"

        );

        card.dataset.sdg = String(sdg);

        card.dataset.count = String(count);

        const number = createElement(

            "span",

            "vision-sdg-number",

            sdg

        );

        const title = createElement(

            "h3",

            "",

            CONFIG.sdgs[sdg]

        );

        const countLabel = createElement(

            "span",

            "vision-sdg-count",

            `${count} ${count === 1 ? "story" : "stories"}`

        );

        const track = createElement(

            "div",

            "vision-sdg-track"

        );

        const fill = createElement(

            "div",

            "vision-sdg-fill"

        );

        const percentage = total > 0

            ? (count / total) * 100

            : 0;

        fill.style.width = `${percentage}%`;

        track.setAttribute("role", "meter");

        track.setAttribute(

            "aria-label",

            `SDG ${sdg} gallery associations`

        );

        track.setAttribute("aria-valuemin", "0");

        track.setAttribute(

            "aria-valuemax",

            String(total)

        );

        track.setAttribute(

            "aria-valuenow",

            String(count)

        );

        track.setAttribute(

            "aria-valuetext",

            `${count} of ${total} gallery stories`

        );

        track.append(fill);

        card.append(

            number,

            title,

            countLabel,

            track

        );

        return card;

    }


    /* ======================================================
       17. SDG VISUALIZATION ENGINE
    ====================================================== */

    function renderSDGDistribution(records) {

        const grid = getElement("vision-sdg-grid");

        const distribution =

            calculateSDGDistribution(records);

        const fragment =

            document.createDocumentFragment();

        distribution.forEach(([sdg, count]) => {

            fragment.append(

                createSDGCard(

                    sdg,

                    count,

                    records.length

                )

            );

        });

        grid.replaceChildren(fragment);

    }


    /* ======================================================
       18. LOADING STATE MANAGEMENT
    ====================================================== */

    function showLoading() {

        const loading = getElement("vision-loading");

        const content = getElement(

            "vision-gallery-content"

        );

        if (loading) {

            loading.hidden = false;

        }

        if (content) {

            content.hidden = true;

        }

    }


    function showGallery() {

        getElement("vision-loading").hidden = true;

        getElement("vision-gallery-content").hidden = false;

    }


    /* ======================================================
       19. ERROR STATE MANAGEMENT
    ====================================================== */

    function showError(error) {

        console.error(

            "EcoVision initialization failed:",

            error

        );

        const loading = getElement("vision-loading");

        const content = getElement(

            "vision-gallery-content"

        );

        if (content) {

            content.hidden = true;

        }

        if (loading) {

            loading.hidden = false;

            loading.classList.remove("vision-loading");

            loading.classList.add("vision-error-state");

            const title = createElement(

                "h3",

                "",

                "Unable to load environmental stories"

            );

            const message = createElement(

                "p",

                "",

                "Please refresh the page or check the gallery data file."

            );

            const retry = createElement(

                "button",

                "btn btn-secondary",

                "Reload Gallery"

            );

            retry.type = "button";

            retry.addEventListener("click", () => {

                window.location.reload();

            });

            loading.replaceChildren(

                title,

                message,

                retry

            );

        }

        updateDashboard([]);

        getElement("vision-sdg-grid")?.replaceChildren();

        getElement("vision-gallery-grid")?.replaceChildren();

        state.records = [];

        state.visibleRecords = [];

        state.initialized = false;

    }


    /* ======================================================
       20. DEVELOPMENT CONTROL MANAGEMENT

       Controls remain disabled until their corresponding
       functionality is implemented.
    ====================================================== */

    function configureDevelopmentControls() {

        [

            "vision-search",

            "vision-category",

            "vision-sdg",

            "vision-sort",

            "vision-reset-filters"

        ].forEach(id => {

            const element = getElement(id);

            if (element) {

                element.disabled = true;

            }

        });

        document.querySelectorAll(

            "[data-vision-category]"

        ).forEach(button => {

            button.disabled = true;

        });

    }


    /* ======================================================
       21. PUBLIC MODULE INTERFACE

       Used by the lightbox and filtering modules
       in the upcoming development steps.
    ====================================================== */

    function exposeGalleryAPI() {

        window.EcoVision = Object.freeze({

            getRecords: () =>

                structuredClone(state.records),

            getVisibleRecords: () =>

                structuredClone(state.visibleRecords),

            getStatistics: () =>

                calculateStatistics(state.records),

            getCategories: () =>

                ({ ...CONFIG.categories }),

            getSDGs: () =>

                ({ ...CONFIG.sdgs }),

            getSDGDistribution: () =>

                calculateSDGDistribution(state.records),

            isInitialized: () =>

                state.initialized,

            render: records => {

                const canonicalRecords = new Map(

                    state.records.map(record =>

                        [record.id, record]

                    )

                );

                if (

                    !Array.isArray(records) ||

                    !records.every(record =>

                        record &&

                        canonicalRecords.has(record.id)

                    ) ||

                    new Set(

                        records.map(record => record.id)

                    ).size !== records.length

                ) {

                    throw new Error(

                        "Invalid gallery render request."

                    );

                }

                renderGallery(

                    records.map(record =>

                        canonicalRecords.get(record.id)

                    )

                );

            }

        });

    }


    /* ======================================================
       22. INITIALIZATION DIAGNOSTICS
    ====================================================== */

    function logDiagnostics() {

        const statistics =

            calculateStatistics(state.records);

        const completeCredits =

            state.records.filter(

                hasCompleteAttribution

            ).length;

        console.info(

            "EcoVision gallery engine initialized successfully."

        );

        console.table({

            GalleryRecords: statistics.totalImages,

            Categories: statistics.totalCategories,

            UniqueSDGs: statistics.totalSDGs,

            ResponsibleActions: statistics.totalActions,

            CompleteCredits: completeCredits,

            PendingCredits:

                state.records.length - completeCredits

        });

        console.table(

            calculateSDGDistribution(state.records)

                .map(([sdg, count]) => ({

                    SDG: sdg,

                    Goal: CONFIG.sdgs[sdg],

                    Stories: count

                }))

        );

        if (completeCredits < state.records.length) {

            console.warn(

                "EcoVision: image attribution remains pending."

            );

        }

    }


    /* ======================================================
       23. APPLICATION INITIALIZATION
    ====================================================== */

    async function initializeEcoVision() {

        if (!getElement("vision-gallery")) {

            return;

        }

        try {

            validateInterface();

            configureDevelopmentControls();

            showLoading();

            state.records = await loadGalleryData();

            updateDashboard(state.records);

            renderSDGDistribution(state.records);

            renderGallery(state.records);

            state.initialized = true;

            exposeGalleryAPI();

            showGallery();

            logDiagnostics();

            document.dispatchEvent(

                new CustomEvent("ecovision:ready")

            );

        } catch (error) {

            showError(error);

        }

    }


    /* ======================================================
       24. DOM READY
    ====================================================== */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initializeEcoVision,

            { once: true }

        );

    } else {

        initializeEcoVision();

    }

})();


/* ==========================================================
   END OF ECOVISION GALLERY ENGINE
========================================================== */

/* ==========================================================
   SUSTAINEXECOM - ECOVISION
   MODULE 02: INTERACTIVE IMAGE LIGHTBOX
========================================================== */

(() => {

    "use strict";


    /* ======================================================
       01. LIGHTBOX STATE
    ====================================================== */

    const state = {
        records: [],
        activeIndex: -1,
        lastFocusedElement: null,
        initialized: false
    };


    /* ======================================================
       02. DOM UTILITIES
    ====================================================== */

    const get = id => document.getElementById(id);

    function createElement(tag, className = "", text = "") {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== "") {
            element.textContent = String(text);
        }

        return element;

    }

    function validText(value) {

        return (
            typeof value === "string" &&
            value.trim().length > 0
        );

    }

    function validUrl(value) {

        try {

            const url = new URL(value);

            return ["https:", "http:"]
                .includes(url.protocol);

        } catch {

            return false;

        }

    }


    /* ======================================================
       03. LIGHTBOX ELEMENTS
    ====================================================== */

    function getElements() {

        return {

            dialog: get("vision-lightbox"),

            close: get("vision-lightbox-close"),

            previous: get("vision-lightbox-prev"),

            next: get("vision-lightbox-next"),

            media: get("vision-lightbox-media"),

            content: get("vision-lightbox-content"),

            position: get("vision-lightbox-position")

        };

    }


    /* ======================================================
       04. ENABLE STORY CONTROLS
    ====================================================== */

    function enableStoryControls() {

        document.querySelectorAll(

            ".vision-card-image-button, " +
            ".vision-details-button"

        ).forEach(button => {

            button.disabled = false;

        });

    }


    /* ======================================================
       05. EXPANDED IMAGE GENERATOR
    ====================================================== */

    function createExpandedImage(record) {

        const image = createElement("img");

        image.alt = record.alt;

        image.width = 800;

        image.height = 600;

        image.loading = "eager";

        image.decoding = "async";

        image.addEventListener("error", () => {

            const fallback = createElement(

                "div",

                "vision-image-fallback",

                `Image unavailable: ${record.alt}`

            );

            image.replaceWith(fallback);

        }, { once: true });

        image.src = record.image;

        return image;

    }


    /* ======================================================
       06. ENVIRONMENTAL INFORMATION SECTION
    ====================================================== */

    function createInformationSection(
        heading,
        description,
        extraClass = ""
    ) {

        const section = createElement(

            "section",

            `vision-lightbox-section ${extraClass}`.trim()

        );

        const title = createElement(

            "h3",

            "",

            heading

        );

        const paragraph = createElement(

            "p",

            "",

            description

        );

        section.append(title, paragraph);

        return section;

    }


    /* ======================================================
       07. SDG ASSOCIATIONS
    ====================================================== */

    function createSDGSection(record) {

        const goals = window.EcoVision.getSDGs();

        const section = createElement(

            "section",

            "vision-lightbox-section"

        );

        const heading = createElement(

            "h3",

            "",

            "Related Sustainable Development Goals"

        );

        const badges = createElement(

            "div",

            "vision-lightbox-sdgs"

        );

        record.sdgs.forEach(sdg => {

            const badge = createElement(

                "span",

                "vision-sdg-badge",

                `SDG ${sdg}: ${goals[sdg]}`

            );

            badges.append(badge);

        });

        const note = createElement(

            "p",

            "",

            "These associations are educational " +
            "classifications, not measured SDG achievements."

        );

        section.append(heading, badges, note);

        return section;

    }


    /* ======================================================
       08. IMAGE ATTRIBUTION
    ====================================================== */


function createAttributionSection(record) {

    const container = createElement(
        "section",
        "vision-lightbox-attribution"
    );

    container.append(
        createElement("h3", "", "Image Attribution")
    );

    const credit = record.attribution;

    if (
        !credit ||
        !validText(credit.creator) ||
        !validText(credit.license)
    ) {

        container.append(
            createElement(
                "p",
                "vision-credit-pending",
                "Image attribution requires review."
            )
        );

        return container;
    }

    const isAI = credit.type === "ai-generated";

    container.append(
        createElement(
            "p",
            "",
            `Creator: ${credit.creator}`
        ),
        createElement(
            "p",
            "",
            `Image type: ${
                isAI
                    ? "AI-generated illustration"
                    : "Sourced image"
            }`
        ),
        createElement(
            "p",
            "",
            `License / usage: ${credit.license}`
        )
    );

    if (isAI) {

        container.append(
            createElement(
                "p",
                "",
                "This AI-generated conceptual illustration " +
                "is provided for educational awareness. " +
                "It is not a documentary photograph " +
                "or scientific evidence."
            )
        );

    } else {

        if (
            validText(credit.sourceUrl) &&
            validUrl(credit.sourceUrl) &&
            /^https?:\/\//i.test(credit.sourceUrl)
        ) {

            const source = createElement(
                "a",
                "",
                "View Original Image Source"
            );

            source.href = credit.sourceUrl;
            source.target = "_blank";
            source.rel = "noopener noreferrer";

            container.append(source);

        } else {

            container.append(
                createElement(
                    "p",
                    "vision-credit-pending",
                    "Original source requires verification."
                )
            );

        }

        if (
            validText(credit.licenseUrl) &&
            validUrl(credit.licenseUrl) &&
            /^https?:\/\//i.test(credit.licenseUrl)
        ) {

            const licenseLink = createElement(
                "a",
                "",
                "View License Terms"
            );

            licenseLink.href = credit.licenseUrl;
            licenseLink.target = "_blank";
            licenseLink.rel = "noopener noreferrer";

            container.append(licenseLink);

        }

    }

    if (validText(credit.modifications)) {

        container.append(
            createElement(
                "p",
                "",
                `Modifications: ${credit.modifications}`
            )
        );

    }

    if (validText(credit.verificationStatus)) {

        container.append(
            createElement(
                "p",
                "",
                `Review status: ${credit.verificationStatus}`
            )
        );

    }

    return container;

}



    /* ======================================================
       09. LIGHTBOX CONTENT GENERATOR
    ====================================================== */

    function createStoryContent(record) {

        const fragment =

            document.createDocumentFragment();

        const categories =

            window.EcoVision.getCategories();

        const category = createElement(

            "span",

            "vision-category-label",

            categories[record.category]

        );

        const title = createElement(

            "h2",

            "",

            record.title

        );

        title.id = "vision-lightbox-title";

        const summary = createElement(

            "p",

            "vision-lightbox-summary",

            record.summary

        );

        const details = createElement(

            "div",

            "vision-lightbox-details-grid"

        );

        details.append(

            createInformationSection(

                "Environmental Context",

                record.description

            ),

            createInformationSection(

                "Environmental Impact",

                record.impact

            )

        );

        const action = createInformationSection(

            "Responsible Action",

            record.action,

            "vision-lightbox-action"

        );

        const contextNote = createElement(

            "p",

            "vision-lightbox-hint",

            "The photograph is illustrative and does not " +
            "independently establish a specific environmental " +
            "event or scientific outcome."

        );

        fragment.append(

            category,

            title,

            summary,

            details,

            action,

            createSDGSection(record),

            createAttributionSection(record),

            contextNote

        );

        return fragment;

    }


    /* ======================================================
       10. NAVIGATION STATE
    ====================================================== */

    function updateNavigation() {

        const elements = getElements();

        const total = state.records.length;

        elements.position.textContent =

            `Story ${state.activeIndex + 1} of ${total}`;

        elements.previous.disabled =

            state.activeIndex <= 0;

        elements.next.disabled =

            state.activeIndex >= total - 1;

    }


    /* ======================================================
       11. RENDER ACTIVE STORY
    ====================================================== */

    function renderActiveStory() {

        const record =

            state.records[state.activeIndex];

        if (!record) {

            return false;

        }

        const elements = getElements();

        elements.media.replaceChildren(

            createExpandedImage(record)

        );

        elements.content.replaceChildren(

            createStoryContent(record)

        );

        elements.dialog.dataset.storyId = record.id;

        updateNavigation();

        elements.dialog.scrollTop = 0;

        return true;

    }


    /* ======================================================
       12. OPEN LIGHTBOX
    ====================================================== */

    function openStory(recordId, trigger) {

        const elements = getElements();

        const records =

            window.EcoVision.getVisibleRecords();

        const index = records.findIndex(

            record => record.id === recordId

        );

        if (index === -1) {

            console.warn(

                "EcoVision: requested story is unavailable."

            );

            return;

        }

        if (!elements.dialog.open) {

            state.lastFocusedElement =

                trigger instanceof HTMLElement

                    ? trigger

                    : document.activeElement;

        }

        state.records = records;

        state.activeIndex = index;

        if (!renderActiveStory()) {

            return;

        }

        if (!elements.dialog.open) {

            elements.dialog.showModal();

        }

        elements.close.focus({

            preventScroll: true

        });

    }


    /* ======================================================
       13. PREVIOUS AND NEXT NAVIGATION
    ====================================================== */

    function navigateStory(direction) {

        const elements = getElements();

        if (!elements.dialog.open) {

            return;

        }

        const nextIndex =

            state.activeIndex + direction;

        if (

            nextIndex < 0 ||

            nextIndex >= state.records.length

        ) {

            return;

        }

        const focused = document.activeElement;

        state.activeIndex = nextIndex;

        renderActiveStory();

        // Keep keyboard focus on an available control.

        if (

            focused === elements.previous &&

            elements.previous.disabled

        ) {

            elements.next.focus();

        } else if (

            focused === elements.next &&

            elements.next.disabled

        ) {

            elements.previous.focus();

        }

    }


    /* ======================================================
       14. CLOSE LIGHTBOX
    ====================================================== */

    function closeLightbox() {

        const dialog = get("vision-lightbox");

        if (dialog?.open) {

            dialog.close();

        }

    }


    function handleClose() {

        const elements = getElements();

        const previousFocus =

            state.lastFocusedElement;

        state.records = [];

        state.activeIndex = -1;

        state.lastFocusedElement = null;

        delete elements.dialog.dataset.storyId;

        elements.media.replaceChildren();

        const title = createElement(

            "h2",

            "",

            "Environmental Story"

        );

        title.id = "vision-lightbox-title";

        elements.content.replaceChildren(title);

        elements.position.textContent =

            "Environmental Story";

        if (

            previousFocus instanceof HTMLElement &&

            previousFocus.isConnected &&

            !previousFocus.disabled

        ) {

            previousFocus.focus({

                preventScroll: true

            });

        } else {

            const fallback = document.querySelector(

                ".vision-details-button:not(:disabled)"

            );

            if (fallback) {

                fallback.focus({

                    preventScroll: true

                });

            } else {

                get("main-content")?.focus();

            }

        }

    }


    /* ======================================================
       15. KEYBOARD NAVIGATION
    ====================================================== */

    function handleKeyboard(event) {

        if (

            event.altKey ||

            event.ctrlKey ||

            event.metaKey ||

            event.shiftKey

        ) {

            return;

        }

        if (event.key === "ArrowLeft") {

            event.preventDefault();

            navigateStory(-1);

        } else if (event.key === "ArrowRight") {

            event.preventDefault();

            navigateStory(1);

        }

        // Escape is handled by the native dialog.

    }


    /* ======================================================
       16. BACKDROP CLICK HANDLING
    ====================================================== */

    function handleBackdropClick(event) {

        const dialog = get("vision-lightbox");

        if (event.target !== dialog) {

            return;

        }

        const bounds = dialog.getBoundingClientRect();

        const outside = (

            event.clientX < bounds.left ||

            event.clientX > bounds.right ||

            event.clientY < bounds.top ||

            event.clientY > bounds.bottom

        );

        if (outside) {

            closeLightbox();

        }

    }


    /* ======================================================
       17. LIGHTBOX INITIALIZATION
    ====================================================== */

    function initializeLightbox() {

        if (state.initialized) {

            return;

        }

        if (!window.EcoVision?.isInitialized()) {

            return;

        }

        const elements = getElements();

        const missing = Object.entries(elements)

            .filter(([, element]) => !element)

            .map(([name]) => name);

        if (missing.length > 0) {

            console.error(

                "EcoVision lightbox missing elements:",

                missing

            );

            return;

        }

        if (

            typeof elements.dialog.showModal !== "function"

        ) {

            console.error(

                "This browser does not support native dialogs."

            );

            return;

        }

        elements.close.addEventListener(

            "click",

            closeLightbox

        );

        elements.previous.addEventListener(

            "click",

            () => navigateStory(-1)

        );

        elements.next.addEventListener(

            "click",

            () => navigateStory(1)

        );

        elements.dialog.addEventListener(

            "keydown",

            handleKeyboard

        );

        elements.dialog.addEventListener(

            "click",

            handleBackdropClick

        );

        elements.dialog.addEventListener(

            "close",

            handleClose

        );

        document.addEventListener(

            "ecovision:open-story",

            event => {

                const { recordId, trigger } =

                    event.detail || {};

                openStory(recordId, trigger);

            }

        );

        document.addEventListener(

            "ecovision:gallery-rendered",

            enableStoryControls

        );

        state.initialized = true;

        enableStoryControls();

        console.info(

            "EcoVision interactive lightbox initialized successfully."

        );

    }


    /* ======================================================
       18. GALLERY ENGINE INTEGRATION
    ====================================================== */

    if (window.EcoVision?.isInitialized()) {

        initializeLightbox();

    } else {

        document.addEventListener(

            "ecovision:ready",

            initializeLightbox,

            { once: true }

        );

    }

})();



/* ==========================================================
   SUSTAINEXECOM - ECOVISION
   MODULE 03: ADVANCED SEARCH, FILTERING AND SORTING
========================================================== */

(() => {

    "use strict";

    /* ======================================================
       01. FILTER STATE
    ====================================================== */

    const state = {
        search: "",
        category: "all",
        sdg: "all",
        sort: "default",
        initialized: false
    };

    const get = id => document.getElementById(id);

    const validSortOptions = new Set([
        "default",
        "title-asc",
        "title-desc",
        "category"
    ]);

    /* ======================================================
       02. DOM REFERENCES
    ====================================================== */

    function getControls() {

        return {
            search: get("vision-search"),
            category: get("vision-category"),
            sdg: get("vision-sdg"),
            sort: get("vision-sort"),
            reset: get("vision-reset-filters"),
            grid: get("vision-gallery-grid")
        };

    }

    /* ======================================================
       03. TEXT NORMALIZATION
    ====================================================== */

    function normalizeText(value) {

        return String(value ?? "")
            .normalize("NFKD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim()
            .replace(/\s+/g, " ");

    }

    /* ======================================================
       04. SEARCH INDEX GENERATION
    ====================================================== */

    function createSearchIndex(record) {

        const categories =
            window.EcoVision.getCategories();

        const goals =
            window.EcoVision.getSDGs();

        const fields = [
            record.id,
            record.title,
            record.category,
            categories[record.category],
            record.alt,
            record.summary,
            record.description,
            record.impact,
            record.action,
            ...record.keywords,
            ...record.sdgs.map(sdg =>
                `SDG ${sdg} ${goals[sdg]}`
            )
        ];

        return normalizeText(fields.join(" "));

    }

    /* ======================================================
       05. KEYWORD SEARCH ENGINE
    ====================================================== */

    function matchesSearch(record, search) {

        const query = normalizeText(search);

        if (!query) {
            return true;
        }

        const tokens = query.split(" ");

        const searchableText =
            createSearchIndex(record);

        return tokens.every(token =>
            searchableText.includes(token)
        );

    }

    /* ======================================================
       06. CATEGORY FILTER
    ====================================================== */

    function matchesCategory(record, category) {

        return (
            category === "all" ||
            record.category === category
        );

    }

    /* ======================================================
       07. SDG FILTER
    ====================================================== */

    function matchesSDG(record, sdg) {

        if (sdg === "all") {
            return true;
        }

        const number = Number(sdg);

        return (
            Number.isInteger(number) &&
            record.sdgs.includes(number)
        );

    }

    /* ======================================================
       08. SORTING ENGINE
    ====================================================== */

    function sortRecords(records, sort) {

        const sorted = [...records];

        const categories =
            window.EcoVision.getCategories();

        switch (sort) {

            case "title-asc":

                sorted.sort((a, b) =>
                    a.title.localeCompare(b.title, "en")
                );

                break;

            case "title-desc":

                sorted.sort((a, b) =>
                    b.title.localeCompare(a.title, "en")
                );

                break;

            case "category":

                sorted.sort((a, b) => {

                    const comparison =
                        categories[a.category].localeCompare(
                            categories[b.category],
                            "en"
                        );

                    return comparison ||
                        a.title.localeCompare(b.title, "en");

                });

                break;

            default:

                // Preserve original dataset order.

                break;

        }

        return sorted;

    }

    /* ======================================================
       09. COMBINED FILTERING ENGINE
    ====================================================== */

    function filterRecords(records) {

        const filtered = records.filter(record =>

            matchesSearch(record, state.search) &&

            matchesCategory(record, state.category) &&

            matchesSDG(record, state.sdg)

        );

        return sortRecords(filtered, state.sort);

    }

    /* ======================================================
       10. ACTIVE THEME BUTTON STATE
    ====================================================== */

    function updateThemeButtons() {

        document.querySelectorAll(
            "[data-vision-category]"
        ).forEach(button => {

            const active =
                button.dataset.visionCategory ===
                state.category;

            button.classList.toggle(
                "is-active",
                active
            );

            button.setAttribute(
                "aria-pressed",
                String(active)
            );

        });

    }

    /* ======================================================
       11. RESET BUTTON STATE
    ====================================================== */

    function updateResetButton() {

        const controls = getControls();

        const hasActiveFilters = (

            state.search.trim() !== "" ||

            state.category !== "all" ||

            state.sdg !== "all" ||

            state.sort !== "default"

        );

        controls.reset.disabled = !hasActiveFilters;

    }

    /* ======================================================
       12. EMPTY RESULT RECOVERY
    ====================================================== */

    function enhanceEmptyState() {

        const empty = document.querySelector(
            ".vision-empty-state"
        );

        if (!empty) {
            return;
        }

        const button =
            document.createElement("button");

        button.type = "button";

        button.className =
            "btn btn-primary vision-empty-reset";

        button.textContent = "Clear All Filters";

        button.addEventListener("click", () => {

            resetFilters();

            get("vision-search")?.focus({
                preventScroll: true
            });

        });

        empty.append(button);

    }

    /* ======================================================
       13. APPLY FILTERS
    ====================================================== */

    function applyFilters() {

        if (!window.EcoVision?.isInitialized()) {
            return;
        }

        const records =
            window.EcoVision.getRecords();

        const filtered =
            filterRecords(records);

        window.EcoVision.render(filtered);

        updateThemeButtons();

        updateResetButton();

        enhanceEmptyState();

        document.dispatchEvent(
            new CustomEvent("ecovision:filters-applied", {
                detail: {
                    search: state.search,
                    category: state.category,
                    sdg: state.sdg,
                    sort: state.sort,
                    resultCount: filtered.length
                }
            })
        );

    }

    /* ======================================================
       14. READ CONTROL VALUES
    ====================================================== */

    function readControls() {

        const controls = getControls();

        const categories =
            window.EcoVision.getCategories();

        state.search =
            controls.search.value.trim();

        const category = controls.category.value;

        state.category = (

            category === "all" ||

            Object.hasOwn(categories, category)

        ) ? category : "all";

        const sdg = controls.sdg.value;

        const validSDGs = new Set(
            window.EcoVision.getRecords()
                .flatMap(record => record.sdgs)
        );

        state.sdg = (

            sdg === "all" ||

            validSDGs.has(Number(sdg))

        ) ? sdg : "all";

        state.sort = validSortOptions.has(
            controls.sort.value
        ) ? controls.sort.value : "default";

    }

    /* ======================================================
       15. SYNCHRONIZE FILTER CONTROLS
    ====================================================== */

    function synchronizeControls() {

        const controls = getControls();

        controls.search.value = state.search;

        controls.category.value = state.category;

        controls.sdg.value = state.sdg;

        controls.sort.value = state.sort;

    }

    /* ======================================================
       16. RESET ALL FILTERS
    ====================================================== */

    function resetFilters() {

        state.search = "";

        state.category = "all";

        state.sdg = "all";

        state.sort = "default";

        synchronizeControls();

        applyFilters();

    }

    /* ======================================================
       17. HANDLE CONTROL CHANGES
    ====================================================== */

    function handleControlChange() {

        readControls();

        applyFilters();

    }

    /* ======================================================
       18. ENVIRONMENTAL THEME NAVIGATION
    ====================================================== */

    function handleThemeClick(event) {

        const category =
            event.currentTarget.dataset.visionCategory;

        const categories =
            window.EcoVision.getCategories();

        if (!Object.hasOwn(categories, category)) {
            return;
        }

        // Clicking an active theme removes that filter.

        const selected =
            state.category === category
                ? "all"
                : category;

        // Theme shortcuts start a fresh gallery view.

        state.search = "";

        state.category = selected;

        state.sdg = "all";

        state.sort = "default";

        synchronizeControls();

        applyFilters();

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        get("vision-gallery")?.scrollIntoView({

            behavior: reducedMotion
                ? "instant"
                : "smooth",

            block: "start"

        });

        get("vision-category")?.focus({
            preventScroll: true
        });

    }

    /* ======================================================
       19. ENABLE FILTER CONTROLS
    ====================================================== */

    function enableControls() {

        const controls = getControls();

        [
            controls.search,
            controls.category,
            controls.sdg,
            controls.sort
        ].forEach(control => {

            control.disabled = false;

        });

        document.querySelectorAll(
            "[data-vision-category]"
        ).forEach(button => {

            button.disabled = false;

            button.setAttribute(
                "aria-pressed",
                "false"
            );

        });

        updateResetButton();

    }

    /* ======================================================
       20. REGISTER EVENT LISTENERS
    ====================================================== */

    function registerEvents() {

        const controls = getControls();

        controls.search.addEventListener(
            "input",
            handleControlChange
        );

        controls.category.addEventListener(
            "change",
            handleControlChange
        );

        controls.sdg.addEventListener(
            "change",
            handleControlChange
        );

        controls.sort.addEventListener(
            "change",
            handleControlChange
        );

        controls.reset.addEventListener(
            "click",
            () => {

                resetFilters();

                controls.search.focus({
                    preventScroll: true
                });

            }
        );

        document.querySelectorAll(
            "[data-vision-category]"
        ).forEach(button => {

            button.addEventListener(
                "click",
                handleThemeClick
            );

        });

    }

    /* ======================================================
       21. PUBLIC FILTER API
    ====================================================== */

    function exposeFilterAPI() {

        window.EcoVisionFilters = Object.freeze({

            isInitialized: () =>
                state.initialized,

            getState: () => ({
                search: state.search,
                category: state.category,
                sdg: state.sdg,
                sort: state.sort
            }),

            reset: resetFilters,

            apply: handleControlChange

        });

    }

    /* ======================================================
       22. INITIALIZATION
    ====================================================== */

    function initializeFilters() {

        if (
            state.initialized ||
            !window.EcoVision?.isInitialized()
        ) {
            return;
        }

        const controls = getControls();

        const missing = Object.entries(controls)
            .filter(([, element]) => !element)
            .map(([name]) => name);

        if (missing.length > 0) {

            console.error(
                "EcoVision filter controls missing:",
                missing
            );

            return;

        }

        registerEvents();

        enableControls();

        state.initialized = true;

        exposeFilterAPI();

        resetFilters();

        console.info(
            "EcoVision advanced filtering engine initialized successfully."
        );

    }

    /* ======================================================
       23. GALLERY ENGINE INTEGRATION
    ====================================================== */

    if (window.EcoVision?.isInitialized()) {

        initializeFilters();

    } else {

        document.addEventListener(
            "ecovision:ready",
            initializeFilters,
            { once: true }
        );

    }

})();

/* ==========================================================
   END OF ECOVISION FILTERING ENGINE
========================================================== */
