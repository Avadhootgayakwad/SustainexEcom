
/* ==========================================================
   SUSTAINEXECOM
   ECOLINKS - ENVIRONMENTAL RESOURCE DISCOVERY ENGINE

   Architecture:
   - Asynchronous dataset loading
   - Runtime data validation
   - Dynamic resource rendering
   - KPI calculation
   - Secure external link handling
   - Public application API
========================================================== */

(() => {

    "use strict";


    /* ======================================================
       01. APPLICATION CONFIGURATION
    ====================================================== */

    const CONFIG = {

        dataPath: "assets/data/resources.json",

        categories: {

            government: "Government Portals",

            international: "International Organizations",

            research: "Scientific Research",

            data: "Environmental Open Data",

            education: "Education and Learning",

            action: "Environmental Action"

        },

        scopes: [
            "India",
            "Global"
        ],

        types: [

            "Government Portal",
            "Organization",
            "Knowledge Portal",
            "Research Reports",
            "Research Portal",
            "Open Data",
            "Climate Data",
            "Learning Platform",
            "Learning Resource",
            "Action Initiative",
            "Conservation Initiative"

        ],

        sdgs: {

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

        }

    };


    /* ======================================================
       02. APPLICATION STATE
    ====================================================== */

    const state = {

        records: [],

        visibleRecords: [],

        initialized: false,

        loading: false

    };


    /* ======================================================
       03. DOM UTILITIES
    ====================================================== */

    function getElement(id) {

        return document.getElementById(id);

    }


    function createElement(
        tag,
        className = "",
        text = ""
    ) {

        const element =
            document.createElement(tag);

        if (className) {

            element.className = className;

        }

        if (text !== "") {

            element.textContent = text;

        }

        return element;

    }


    function setText(id, value) {

        const element = getElement(id);

        if (element) {

            element.textContent = String(value);

        }

    }


    /* ======================================================
       04. VALIDATION UTILITIES
    ====================================================== */

    function validText(value) {

        return (

            typeof value === "string" &&

            value.trim().length > 0

        );

    }


    function normalizeText(value) {

        return String(value)

            .trim()

            .toLowerCase()

            .replace(/\s+/g, " ");

    }


    function validTextArray(value) {

        return (

            Array.isArray(value) &&

            value.length >= 3 &&

            value.every(validText) &&

            new Set(
                value.map(normalizeText)
            ).size === value.length

        );

    }


    function validExternalUrl(value) {

        if (!validText(value)) {

            return false;

        }

        try {

            const url = new URL(value);

            return (

                url.protocol === "https:" &&

                url.hostname.includes(".") &&

                !url.username &&

                !url.password &&

                !/\s/.test(value)

            );

        } catch {

            return false;

        }

    }


    function validSDGs(value) {

        return (

            Array.isArray(value) &&

            value.length > 0 &&

            value.every(sdg =>

                Number.isInteger(sdg) &&

                sdg >= 1 &&

                sdg <= 17

            ) &&

            new Set(value).size === value.length

        );

    }


    /* ======================================================
       05. HTML INTERFACE VALIDATION
    ====================================================== */

    function validateInterface() {

        const requiredIds = [

            "links-total-resources",

            "links-total-categories",

            "links-total-scopes",

            "links-total-featured",

            "links-loading",

            "links-directory-content",

            "links-resource-grid",

            "links-result-count",

            "links-featured-grid",

            "links-search",

            "links-category",

            "links-scope",

            "links-sort",

            "links-reset-filters",

            "links-category-distribution",

            "links-scope-distribution",

            "links-sdg-distribution"

        ];

        const missingIds = requiredIds.filter(

            id => !getElement(id)

        );

        if (missingIds.length > 0) {

            throw new Error(

                "Missing EcoLinks HTML elements: " +

                missingIds.join(", ")

            );

        }

    }


    /* ======================================================
       06. RUNTIME DATASET VALIDATION
    ====================================================== */

    function validateDataset(records) {

        if (

            !Array.isArray(records) ||

            records.length === 0

        ) {

            throw new Error(

                "EcoLinks dataset must be a non-empty array."

            );

        }

        const requiredFields = [

            "id",
            "title",
            "organization",
            "category",
            "scope",
            "type",
            "description",
            "useCase",
            "url",
            "keywords",
            "sdgs",
            "featured"

        ];

        const textFields = [

            "id",
            "title",
            "organization",
            "category",
            "scope",
            "type",
            "description",
            "useCase",
            "url"

        ];

        const ids = new Set();

        const titles = new Set();

        const urls = new Set();


        records.forEach((record, index) => {

            const position = index + 1;

            if (

                !record ||

                typeof record !== "object" ||

                Array.isArray(record)

            ) {

                throw new Error(

                    `Invalid resource at position ${position}.`

                );

            }


            if (

                Object.keys(record).length !==
                    requiredFields.length ||

                !requiredFields.every(field =>

                    Object.hasOwn(record, field)

                )

            ) {

                throw new Error(

                    `Invalid resource schema at position ${position}.`

                );

            }


            for (const field of textFields) {

                if (!validText(record[field])) {

                    throw new Error(

                        `Invalid ${field} at resource ${position}.`

                    );

                }

            }


            if (!/^RES-\d{3,}$/.test(record.id)) {

                throw new Error(

                    `Invalid resource ID: ${record.id}`

                );

            }


            if (ids.has(record.id)) {

                throw new Error(

                    `Duplicate resource ID: ${record.id}`

                );

            }

            ids.add(record.id);


            const title =
                normalizeText(record.title);

            if (titles.has(title)) {

                throw new Error(

                    `Duplicate resource title: ${record.title}`

                );

            }

            titles.add(title);


            if (

                !Object.hasOwn(
                    CONFIG.categories,
                    record.category
                )

            ) {

                throw new Error(

                    `Invalid category: ${record.id}`

                );

            }


            if (

                !CONFIG.scopes.includes(
                    record.scope
                )

            ) {

                throw new Error(

                    `Invalid geographic scope: ${record.id}`

                );

            }


            if (

                !CONFIG.types.includes(
                    record.type
                )

            ) {

                throw new Error(

                    `Invalid resource type: ${record.id}`

                );

            }


            if (!validExternalUrl(record.url)) {

                throw new Error(

                    `Invalid external URL: ${record.id}`

                );

            }


            const normalizedUrl =

                new URL(record.url)

                    .href

                    .replace(/\/$/, "");


            if (urls.has(normalizedUrl)) {

                throw new Error(

                    `Duplicate resource URL: ${record.id}`

                );

            }

            urls.add(normalizedUrl);


            if (!validTextArray(record.keywords)) {

                throw new Error(

                    `Invalid keywords: ${record.id}`

                );

            }


            if (!validSDGs(record.sdgs)) {

                throw new Error(

                    `Invalid SDG associations: ${record.id}`

                );

            }


            if (

                typeof record.featured !== "boolean"

            ) {

                throw new Error(

                    `Invalid featured status: ${record.id}`

                );

            }

        });

        return records;

    }


    /* ======================================================
       07. ASYNCHRONOUS DATA LOADING
    ====================================================== */

    async function loadDataset() {

        const response = await fetch(

            CONFIG.dataPath,

            {
                cache: "no-cache"
            }

        );

        if (!response.ok) {

            throw new Error(

                `Resource dataset request failed: ${response.status}`

            );

        }

        const records = await response.json();

        return validateDataset(records);

    }


    /* ======================================================
       08. STATISTICS ENGINE
    ====================================================== */

    function calculateStatistics(records) {

        return {

            totalResources: records.length,

            totalCategories: new Set(

                records.map(
                    record => record.category
                )

            ).size,

            totalScopes: new Set(

                records.map(
                    record => record.scope
                )

            ).size,

            totalFeatured: records.filter(

                record => record.featured

            ).length,

            totalOrganizations: new Set(

                records.map(
                    record => record.organization
                )

            ).size,

            totalTypes: new Set(

                records.map(
                    record => record.type
                )

            ).size,

            totalSDGs: new Set(

                records.flatMap(
                    record => record.sdgs
                )

            ).size

        };

    }


    function updateDashboard() {

        const statistics =

            calculateStatistics(state.records);


        setText(

            "links-total-resources",

            statistics.totalResources

        );


        setText(

            "links-total-categories",

            statistics.totalCategories

        );


        setText(

            "links-total-scopes",

            statistics.totalScopes

        );


        setText(

            "links-total-featured",

            statistics.totalFeatured

        );

    }


    /* ======================================================
       09. DISTRIBUTION DATA ENGINE
    ====================================================== */

    function calculateDistribution(records, field) {

        const distribution = new Map();

        records.forEach(record => {

            const value = record[field];

            distribution.set(

                value,

                (distribution.get(value) || 0) + 1

            );

        });

        return Array.from(

            distribution,

            ([label, count]) => ({

                label,

                count

            })

        );

    }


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

        return Array.from(

            distribution,

            ([sdg, count]) => ({

                sdg,

                name: CONFIG.sdgs[sdg],

                count

            })

        ).sort(

            (a, b) => a.sdg - b.sdg

        );

    }


    /* ======================================================
       10. RESOURCE METADATA COMPONENT
    ====================================================== */

    function createResourceMetadata(record) {

        const container = createElement(

            "div",

            "links-resource-meta"

        );


        const category = createElement(

            "span",

            "links-category-label",

            CONFIG.categories[record.category]

        );


        const scope = createElement(

            "span",

            "links-scope-label",

            record.scope

        );


        const type = createElement(

            "span",

            "links-type-label",

            record.type

        );


        container.append(

            category,

            scope,

            type

        );

        return container;

    }


    /* ======================================================
       11. SDG BADGE COMPONENT
    ====================================================== */

    function createSDGBadges(record) {

        const container = createElement(

            "div",

            "links-resource-sdgs"

        );


        container.setAttribute(

            "aria-label",

            "Associated Sustainable Development Goals"

        );


        record.sdgs.forEach(sdg => {

            const badge = createElement(

                "span",

                "links-sdg-badge",

                `SDG ${sdg}`

            );


            badge.title = CONFIG.sdgs[sdg];


            badge.setAttribute(

                "aria-label",

                `SDG ${sdg}: ${CONFIG.sdgs[sdg]}`

            );


            container.append(badge);

        });

        return container;

    }


    /* ======================================================
       12. SECURE EXTERNAL LINK COMPONENT
    ====================================================== */

    function createExternalLink(record) {

        if (!validExternalUrl(record.url)) {

            throw new Error(

                `Unsafe or invalid URL: ${record.id}`

            );

        }


        const link = createElement(

            "a",

            "links-resource-link",

            "Visit Resource"

        );


        link.href = record.url;

        link.target = "_blank";

        link.rel = "noopener noreferrer";


        link.setAttribute(

            "aria-label",

            `Visit ${record.title} (opens in a new tab)`

        );


        const icon = createElement(

            "span",

            "links-external-icon",

            "↗"

        );


        icon.setAttribute(

            "aria-hidden",

            "true"

        );


        link.append(icon);

        return link;

    }


    /* ======================================================
       13. PRACTICAL USE CASE COMPONENT
    ====================================================== */

    function createUseCase(record) {

        const container = createElement(

            "div",

            "links-resource-usecase"

        );


        const heading = createElement(

            "strong",

            "",

            "How You Can Use It"

        );


        const description = createElement(

            "p",

            "",

            record.useCase

        );


        container.append(

            heading,

            description

        );

        return container;

    }


    /* ======================================================
       14. RESOURCE CARD FOOTER
    ====================================================== */

    function createResourceFooter(record) {

        const footer = createElement(

            "div",

            "links-resource-footer"

        );


        const domain = new URL(

            record.url

        ).hostname;


        const domainLabel = createElement(

            "span",

            "links-resource-domain",

            domain

        );


        const resourceId = createElement(

            "span",

            "links-resource-id",

            record.id

        );


        footer.append(

            domainLabel,

            createExternalLink(record),

            resourceId

        );

        return footer;

    }


    /* ======================================================
       15. RESOURCE CARD GENERATOR
    ====================================================== */

    function createResourceCard(record) {

        const card = createElement(

            "article",

            "links-resource-card"

        );


        card.dataset.resourceId = record.id;

        card.dataset.category = record.category;

        card.dataset.scope = record.scope;

        card.dataset.featured = String(

            record.featured

        );


        const header = createElement(

            "div",

            "links-resource-header"

        );


        const organization = createElement(

            "span",

            "links-resource-organization",

            record.organization

        );


        header.append(organization);


        if (record.featured) {

            const featuredLabel = createElement(

                "span",

                "links-featured-label",

                "Featured"

            );

            header.append(featuredLabel);

        }


        const title = createElement(

            "h3",

            "links-resource-title",

            record.title

        );


        const description = createElement(

            "p",

            "links-resource-description",

            record.description

        );


        card.append(

            header,

            title,

            createResourceMetadata(record),

            description,

            createUseCase(record),

            createSDGBadges(record),

            createResourceFooter(record)

        );

        return card;

    }


    /* ======================================================
       16. EMPTY RESULT STATE
    ====================================================== */

    function createEmptyState() {

        const container = createElement(

            "div",

            "links-empty-state"

        );


        const title = createElement(

            "h3",

            "",

            "No Matching Resources"

        );


        const description = createElement(

            "p",

            "",

            "Try a different search term or adjust your filters to discover more environmental resources."

        );


        container.append(

            title,

            description

        );

        return container;

    }


    /* ======================================================
       17. DIRECTORY RENDERING ENGINE
    ====================================================== */

    function renderDirectory(records) {

        const grid = getElement(

            "links-resource-grid"

        );


        if (!grid) {

            throw new Error(

                "Resource grid is unavailable."

            );

        }


        state.visibleRecords = [...records];


        const fragment =

            document.createDocumentFragment();


        if (records.length === 0) {

            fragment.append(

                createEmptyState()

            );

        } else {

            records.forEach(record => {

                fragment.append(

                    createResourceCard(record)

                );

            });

        }


        grid.replaceChildren(fragment);


        setText(

            "links-result-count",

            `Showing ${records.length} of ${state.records.length} resources`

        );


        document.dispatchEvent(

            new CustomEvent(

                "ecolinks:directory-rendered",

                {

                    detail: {

                        visibleCount: records.length,

                        totalCount: state.records.length

                    }

                }

            )

        );

    }


    /* ======================================================
       18. LOADING STATE MANAGEMENT
    ====================================================== */

    function showLoading() {

        state.loading = true;


        getElement(

            "links-loading"

        ).hidden = false;


        getElement(

            "links-directory-content"

        ).hidden = true;

    }


    function showDirectory() {

        state.loading = false;


        getElement(

            "links-loading"

        ).hidden = true;


        getElement(

            "links-directory-content"

        ).hidden = false;

    }


    /* ======================================================
       19. DEVELOPMENT CONTROL MANAGEMENT
    ====================================================== */

    function disableFilterControls() {

        const controlIds = [

            "links-search",

            "links-category",

            "links-scope",

            "links-sort",

            "links-reset-filters"

        ];


        controlIds.forEach(id => {

            const control = getElement(id);

            if (control) {

                control.disabled = true;

            }

        });


        document.querySelectorAll(

            "[data-links-category]"

        ).forEach(button => {

            button.disabled = true;

        });

    }


    /* ======================================================
       20. ERROR HANDLING
    ====================================================== */

    function showError(error) {

        console.error(

            "EcoLinks initialization failed:",

            error

        );


        state.records = [];

        state.visibleRecords = [];

        state.loading = false;

        state.initialized = false;


        disableFilterControls();


        const loading = getElement(

            "links-loading"

        );


        const content = getElement(

            "links-directory-content"

        );


        if (content) {

            content.hidden = true;

        }


        if (loading) {

            loading.hidden = false;

            loading.className = "links-error-state";

            loading.setAttribute("role", "alert");


            const heading = createElement(

                "h3",

                "",

                "Unable to Load Resources"

            );


            const description = createElement(

                "p",

                "",

                "The environmental resource directory could not be loaded. Please refresh the page and try again."

            );


            const retry = createElement(

                "button",

                "btn btn-primary links-retry-button",

                "Try Again"

            );


            retry.type = "button";


            retry.addEventListener(

                "click",

                () => window.location.reload()

            );


            loading.replaceChildren(

                heading,

                description,

                retry

            );

        }


        [

            "links-total-resources",

            "links-total-categories",

            "links-total-scopes",

            "links-total-featured"

        ].forEach(id => setText(id, 0));


        const grid = getElement(

            "links-resource-grid"

        );


        if (grid) {

            grid.replaceChildren();

        }


        [

            "links-featured-grid",

            "links-category-distribution",

            "links-scope-distribution",

            "links-sdg-distribution"

        ].forEach(id => {

            const container = getElement(id);

            if (container) {

                container.setAttribute(

                    "aria-busy",

                    "false"

                );

                container.replaceChildren(

                    createElement(

                        "p",

                        "links-placeholder",

                        "Resource data is currently unavailable."

                    )

                );

            }

        });

    }


    /* ======================================================
       21. PUBLIC APPLICATION API
    ====================================================== */

    function exposeApplicationAPI() {

        window.EcoLinks = Object.freeze({

            isInitialized: () =>

                state.initialized,


            getRecords: () =>

                structuredClone(state.records),


            getVisibleRecords: () =>

                structuredClone(

                    state.visibleRecords

                ),


            getStatistics: () =>

                calculateStatistics(

                    state.records

                ),


            getCategories: () => ({

                ...CONFIG.categories

            }),


            getScopes: () => [

                ...CONFIG.scopes

            ],


            getSDGs: () => ({

                ...CONFIG.sdgs

            }),


            getFeaturedRecords: () =>

                structuredClone(

                    state.records.filter(

                        record => record.featured

                    )

                ),


            getCategoryDistribution: () =>

                calculateDistribution(

                    state.records,

                    "category"

                ),


            getScopeDistribution: () =>

                calculateDistribution(

                    state.records,

                    "scope"

                ),


            getSDGDistribution: () =>

                calculateSDGDistribution(

                    state.records

                ),


            render: records => {

                if (!Array.isArray(records)) {

                    throw new TypeError(

                        "Render requires an array."

                    );

                }


                const canonicalRecords = new Map(

                    state.records.map(record => [

                        record.id,

                        record

                    ])

                );


                const ids = new Set();


                const validatedRecords =

                    records.map(record => {

                        const id = record?.id;


                        if (

                            !canonicalRecords.has(id) ||

                            ids.has(id)

                        ) {

                            throw new Error(

                                `Invalid or duplicate resource ID: ${id}`

                            );

                        }


                        ids.add(id);


                        return canonicalRecords.get(id);

                    });


                renderDirectory(validatedRecords);

            }

        });

    }


    /* ======================================================
       22. DEVELOPMENT PLACEHOLDERS
    ====================================================== */

    function updateDevelopmentPlaceholders() {

        const placeholders = [

            {

                id: "links-featured-grid",

                text: "Featured resources will be activated in the next development stages."

            },

            {

                id: "links-category-distribution",

                text: "Category analytics are awaiting activation."

            },

            {

                id: "links-scope-distribution",

                text: "Geographic analytics are awaiting activation."

            },

            {

                id: "links-sdg-distribution",

                text: "SDG analytics are awaiting activation."

            }

        ];


        placeholders.forEach(item => {

            const element = getElement(item.id);


            element.setAttribute(

                "aria-busy",

                "false"

            );


            element.replaceChildren(

                createElement(

                    "p",

                    "links-placeholder",

                    item.text

                )

            );

        });

    }


    /* ======================================================
       23. DEVELOPMENT DIAGNOSTICS
    ====================================================== */

    function logDiagnostics() {

        console.log(

            "EcoLinks resource directory initialized successfully."

        );


        console.table(

            calculateStatistics(state.records)

        );


        console.table(

            calculateDistribution(

                state.records,

                "category"

            )

        );


        console.table(

            calculateDistribution(

                state.records,

                "scope"

            )

        );


        console.info(

            "EcoLinks: external URL syntax validated. Live link availability has not been verified."

        );

    }


    /* ======================================================
       24. APPLICATION INITIALIZATION
    ====================================================== */

    async function initializeEcoLinks() {

        if (

            state.initialized ||

            state.loading

        ) {

            return;

        }


        try {

            validateInterface();

            disableFilterControls();

            showLoading();


            state.records = await loadDataset();


            updateDashboard();


            renderDirectory(state.records);


            updateDevelopmentPlaceholders();


            state.initialized = true;


            exposeApplicationAPI();


            showDirectory();


            logDiagnostics();


            document.dispatchEvent(

                new CustomEvent(

                    "ecolinks:ready",

                    {

                        detail: {

                            totalResources:

                                state.records.length

                        }

                    }

                )

            );

        } catch (error) {

            showError(error);

        }

    }


    /* ======================================================
       25. APPLICATION ENTRY POINT
    ====================================================== */

    if (

        document.readyState === "loading"

    ) {

        document.addEventListener(

            "DOMContentLoaded",

            initializeEcoLinks,

            { once: true }

        );

    } else {

        initializeEcoLinks();

    }

})();

/* ==========================================================
   END OF ECOLINKS CORE ENGINE
========================================================== */

/* ==========================================================
   SUSTAINEXECOM
   ECOLINKS - ADVANCED RESOURCE FILTERING ENGINE

   Features:
   - Multi-keyword search
   - Combined category and geographic filtering
   - Five sorting modes
   - Interactive category explorer
   - Accessible reset and empty states
========================================================== */

(() => {

    "use strict";

    /* ======================================================
       01. FILTER CONFIGURATION
    ====================================================== */

    const DEFAULT_FILTERS = Object.freeze({

        search: "",
        category: "all",
        scope: "all",
        sort: "default"

    });

    const VALID_SORTS = new Set([

        "default",
        "title-asc",
        "title-desc",
        "category",
        "featured"

    ]);

    const state = {

        ...DEFAULT_FILTERS,

        initialized: false

    };

    let api = null;

    let searchIndex = new Map();


    /* ======================================================
       02. DOM UTILITIES
    ====================================================== */

    function getElement(id) {

        return document.getElementById(id);

    }


    function getControls() {

        return {

            search: getElement("links-search"),

            category: getElement("links-category"),

            scope: getElement("links-scope"),

            sort: getElement("links-sort"),

            reset: getElement("links-reset-filters"),

            grid: getElement("links-resource-grid")

        };

    }


    function validateControls() {

        const controls = getControls();

        const missing = Object.entries(controls)

            .filter(([, element]) => !element)

            .map(([name]) => name);

        if (missing.length > 0) {

            throw new Error(

                "Missing EcoLinks filter controls: " +

                missing.join(", ")

            );

        }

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
       04. SEARCH INDEX GENERATOR
    ====================================================== */

    function buildSearchIndex() {

        const records = api.getRecords();

        const categories = api.getCategories();

        const sdgs = api.getSDGs();

        searchIndex = new Map();


        records.forEach(record => {

            const sdgTerms = record.sdgs.flatMap(

                sdg => [

                    `SDG ${sdg}`,

                    sdgs[sdg]

                ]

            );


            const searchableContent = [

                record.id,

                record.title,

                record.organization,

                record.category,

                categories[record.category],

                record.scope,

                record.type,

                record.description,

                record.useCase,

                record.url,

                ...record.keywords,

                ...sdgTerms

            ];


            searchIndex.set(

                record.id,

                normalizeText(

                    searchableContent.join(" ")

                )

            );

        });

    }


    /* ======================================================
       05. MULTI-KEYWORD SEARCH
    ====================================================== */

    function getSearchTokens() {

        const query = normalizeText(state.search);

        return query

            ? query.split(/\s+/).filter(Boolean)

            : [];

    }


    function matchesSearch(record, tokens) {

        if (tokens.length === 0) {

            return true;

        }

        const indexedContent =

            searchIndex.get(record.id) || "";

        return tokens.every(

            token => indexedContent.includes(token)

        );

    }


    /* ======================================================
       06. CATEGORY FILTER
    ====================================================== */

    function matchesCategory(record) {

        return (

            state.category === "all" ||

            record.category === state.category

        );

    }


    /* ======================================================
       07. GEOGRAPHIC FILTER
    ====================================================== */

    function matchesScope(record) {

        return (

            state.scope === "all" ||

            record.scope === state.scope

        );

    }


    /* ======================================================
       08. COMBINED FILTERING ENGINE
    ====================================================== */

    function filterRecords(records) {

        const tokens = getSearchTokens();

        return records.filter(record =>

            matchesSearch(record, tokens) &&

            matchesCategory(record) &&

            matchesScope(record)

        );

    }


    /* ======================================================
       09. SORTING ENGINE
    ====================================================== */

    function sortRecords(records) {

        const sorted = [...records];

        const categories = api.getCategories();

        const compareTitles = (a, b) =>

            a.title.localeCompare(

                b.title,

                "en",

                { sensitivity: "base" }

            );


        switch (state.sort) {

            case "title-asc":

                sorted.sort(compareTitles);

                break;


            case "title-desc":

                sorted.sort(

                    (a, b) => compareTitles(b, a)

                );

                break;


            case "category":

                sorted.sort((a, b) => {

                    const categoryComparison =

                        categories[a.category]

                            .localeCompare(

                                categories[b.category],

                                "en"

                            );

                    return (

                        categoryComparison ||

                        compareTitles(a, b)

                    );

                });

                break;


            case "featured":

                sorted.sort((a, b) =>

                    Number(b.featured) -

                    Number(a.featured) ||

                    compareTitles(a, b)

                );

                break;


            case "default":

            default:

                break;

        }

        return sorted;

    }


    /* ======================================================
       10. FILTER STATE VALIDATION
    ====================================================== */

    function readControls() {

        const controls = getControls();

        const categories = api.getCategories();

        const scopes = api.getScopes();


        state.search = controls.search.value;


        state.category =

            Object.hasOwn(

                categories,

                controls.category.value

            )

                ? controls.category.value

                : "all";


        state.scope =

            scopes.includes(controls.scope.value)

                ? controls.scope.value

                : "all";


        state.sort =

            VALID_SORTS.has(controls.sort.value)

                ? controls.sort.value

                : "default";

    }


    function synchronizeControls() {

        const controls = getControls();

        controls.search.value = state.search;

        controls.category.value = state.category;

        controls.scope.value = state.scope;

        controls.sort.value = state.sort;

    }


    /* ======================================================
       11. ACTIVE CATEGORY BUTTONS
    ====================================================== */

    function updateCategoryButtons() {

        document.querySelectorAll(

            "[data-links-category]"

        ).forEach(button => {

            const isActive =

                button.dataset.linksCategory ===

                state.category;


            button.classList.toggle(

                "is-active",

                isActive

            );


            button.setAttribute(

                "aria-pressed",

                String(isActive)

            );

        });

    }


    /* ======================================================
       12. RESET BUTTON STATE
    ====================================================== */

    function hasActiveFilters() {

        return (

            normalizeText(state.search) !== "" ||

            state.category !== "all" ||

            state.scope !== "all" ||

            state.sort !== "default"

        );

    }


    function updateResetButton() {

        const controls = getControls();

        controls.reset.disabled =

            !hasActiveFilters();

    }


    /* ======================================================
       13. EMPTY RESULT RESET BUTTON
    ====================================================== */

    function enhanceEmptyState() {

        const emptyState = document.querySelector(

            "#links-resource-grid .links-empty-state"

        );

        if (!emptyState) {

            return;

        }

        if (

            emptyState.querySelector(

                ".links-empty-reset"

            )

        ) {

            return;

        }


        const button =

            document.createElement("button");


        button.type = "button";

        button.className =

            "btn btn-primary links-empty-reset";

        button.textContent = "Clear All Filters";


        button.addEventListener("click", () => {

            resetFilters();

            getControls().search.focus();

        });


        emptyState.append(button);

    }


    /* ======================================================
       14. MAIN FILTER APPLICATION ENGINE
    ====================================================== */

    function applyFilters() {

        const records = api.getRecords();

        const filtered = filterRecords(records);

        const sorted = sortRecords(filtered);


        api.render(sorted);


        updateCategoryButtons();

        updateResetButton();

        enhanceEmptyState();


        document.dispatchEvent(

            new CustomEvent(

                "ecolinks:filters-applied",

                {

                    detail: {

                        search: state.search,

                        category: state.category,

                        scope: state.scope,

                        sort: state.sort,

                        visibleCount: sorted.length,

                        totalCount: records.length

                    }

                }

            )

        );

        return sorted.length;

    }


    /* ======================================================
       15. RESET FILTERS
    ====================================================== */

    function resetFilters() {

        Object.assign(

            state,

            DEFAULT_FILTERS

        );

        synchronizeControls();

        return applyFilters();

    }


    /* ======================================================
       16. INPUT EVENT HANDLER
    ====================================================== */

    function handleControlChange() {

        readControls();

        synchronizeControls();

        return applyFilters();

    }


    /* ======================================================
       17. INTERACTIVE CATEGORY EXPLORER
    ====================================================== */

    function handleCategoryButton(event) {

        const button = event.currentTarget;

        const category =

            button.dataset.linksCategory;

        const categories = api.getCategories();


        if (

            !Object.hasOwn(categories, category)

        ) {

            return;

        }


        const selectedCategory =

            state.category === category

                ? "all"

                : category;


        Object.assign(

            state,

            DEFAULT_FILTERS,

            {

                category: selectedCategory

            }

        );


        synchronizeControls();

        applyFilters();


        const directory = getElement(

            "links-directory"

        );


        const reducedMotion =

            window.matchMedia(

                "(prefers-reduced-motion: reduce)"

            ).matches;


        getControls().category.focus({

            preventScroll: true

        });


        directory?.scrollIntoView({

            behavior: reducedMotion

                ? "instant"

                : "smooth",

            block: "start"

        });

    }


    /* ======================================================
       18. EVENT LISTENER REGISTRATION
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


        controls.scope.addEventListener(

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

                controls.search.focus();

            }

        );


        document.querySelectorAll(

            "[data-links-category]"

        ).forEach(button => {

            button.addEventListener(

                "click",

                handleCategoryButton

            );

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

            controls.scope,

            controls.sort

        ].forEach(control => {

            control.disabled = false;

        });


        document.querySelectorAll(

            "[data-links-category]"

        ).forEach(button => {

            button.disabled = false;

        });

    }


    /* ======================================================
       20. PUBLIC FILTER API
    ====================================================== */

    function exposeFilterAPI() {

        window.EcoLinksFilters = Object.freeze({

            isInitialized: () =>

                state.initialized,


            getState: () => ({

                search: state.search,

                category: state.category,

                scope: state.scope,

                sort: state.sort

            }),


            getSearchIndexSize: () =>

                searchIndex.size,


            apply: handleControlChange,


            reset: resetFilters

        });

    }


    /* ======================================================
       21. FILTER ENGINE INITIALIZATION
    ====================================================== */

    function initializeFilters() {

        if (state.initialized) {

            return;

        }

        api = window.EcoLinks;


        if (!api?.isInitialized()) {

            return;

        }


        try {

            validateControls();

            buildSearchIndex();

            registerEvents();

            enableControls();

            resetFilters();

            state.initialized = true;

            exposeFilterAPI();


            console.log(

                "EcoLinks advanced filtering engine initialized successfully."

            );


            console.table({

                SearchIndexSize: searchIndex.size,

                Categories:

                    Object.keys(

                        api.getCategories()

                    ).length,

                GeographicScopes:

                    api.getScopes().length,

                SortingModes: VALID_SORTS.size

            });

        } catch (error) {

            console.error(

                "EcoLinks filter initialization failed:",

                error

            );

        }

    }


    /* ======================================================
       22. APPLICATION ENTRY POINT
    ====================================================== */

    if (window.EcoLinks?.isInitialized()) {

        initializeFilters();

    } else {

        document.addEventListener(

            "ecolinks:ready",

            initializeFilters,

            { once: true }

        );

    }

})();

/* ==========================================================
   END OF ECOLINKS ADVANCED FILTERING ENGINE
========================================================== */


/* ==========================================================
   SUSTAINEXECOM
   ECOLINKS - RESOURCE ANALYTICS ENGINE

   Features:
   - Featured resource generation
   - Category distribution
   - Geographic distribution
   - SDG coverage analysis
   - Dynamic percentage calculation
   - Accessible data visualization
========================================================== */

(() => {

    "use strict";

    let api = null;

    const state = {
        initialized: false
    };


    /* ======================================================
       01. DOM UTILITIES
    ====================================================== */

    function getElement(id) {

        return document.getElementById(id);

    }


    function createElement(
        tag,
        className = "",
        text = ""
    ) {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text !== "") {
            element.textContent = text;
        }

        return element;

    }


    function validateInterface() {

        const requiredIds = [

            "links-featured-grid",

            "links-category-distribution",

            "links-scope-distribution",

            "links-sdg-distribution"

        ];

        const missing = requiredIds.filter(

            id => !getElement(id)

        );

        if (missing.length > 0) {

            throw new Error(

                "Missing EcoLinks analytics elements: " +

                missing.join(", ")

            );

        }

    }


    /* ======================================================
       02. PERCENTAGE CALCULATION
    ====================================================== */

    function calculatePercentage(count, total) {

        if (

            !Number.isFinite(count) ||

            !Number.isFinite(total) ||

            total <= 0

        ) {

            return 0;

        }

        return Math.min(

            100,

            Math.max(0, count / total * 100)

        );

    }


    function formatPercentage(value) {

        return `${value.toFixed(2)}%`;

    }


    /* ======================================================
       03. ANALYTICS DATA PROCESSING
    ====================================================== */

    function getAnalyticsSummary() {

        const statistics = api.getStatistics();

        const total = statistics.totalResources;

        const categories = api.getCategories();


        const categoryDistribution =

            api.getCategoryDistribution().map(item => ({

                category: item.label,

                label: categories[item.label],

                count: item.count,

                percentage: calculatePercentage(

                    item.count,

                    total

                )

            }));


        const scopeDistribution =

            api.getScopeDistribution().map(item => ({

                scope: item.label,

                label: item.label,

                count: item.count,

                percentage: calculatePercentage(

                    item.count,

                    total

                )

            }));


        const sdgDistribution =

            api.getSDGDistribution().map(item => ({

                sdg: item.sdg,

                name: item.name,

                count: item.count,

                percentage: calculatePercentage(

                    item.count,

                    total

                )

            }));


        return {

            totalResources: total,

            totalFeatured: statistics.totalFeatured,

            totalCategories: statistics.totalCategories,

            totalScopes: statistics.totalScopes,

            totalSDGs: statistics.totalSDGs,

            featuredPercentage: calculatePercentage(

                statistics.totalFeatured,

                total

            ),

            categoryDistribution,

            scopeDistribution,

            sdgDistribution

        };

    }


    /* ======================================================
       04. FEATURED RESOURCE EXTERNAL LINK
    ====================================================== */

    function createFeaturedLink(record) {

        const url = new URL(record.url);

        if (

            url.protocol !== "https:" ||

            url.username ||

            url.password

        ) {

            throw new Error(

                `Invalid featured resource URL: ${record.id}`

            );

        }


        const link = createElement(

            "a",

            "links-resource-link",

            "Visit Resource"

        );

        link.href = url.href;

        link.target = "_blank";

        link.rel = "noopener noreferrer";


        link.setAttribute(

            "aria-label",

            `Visit ${record.title} (opens in a new tab)`

        );


        const icon = createElement(

            "span",

            "links-external-icon",

            "↗"

        );

        icon.setAttribute("aria-hidden", "true");

        link.append(icon);

        return link;

    }


    /* ======================================================
       05. FEATURED RESOURCE METADATA
    ====================================================== */

    function createFeaturedMetadata(record) {

        const categories = api.getCategories();

        const container = createElement(

            "div",

            "links-resource-meta"

        );

        container.append(

            createElement(

                "span",

                "links-category-label",

                categories[record.category]

            ),

            createElement(

                "span",

                "links-scope-label",

                record.scope

            ),

            createElement(

                "span",

                "links-type-label",

                record.type

            )

        );

        return container;

    }


    /* ======================================================
       06. FEATURED SDG BADGES
    ====================================================== */

    function createFeaturedSDGs(record) {

        const sdgs = api.getSDGs();

        const container = createElement(

            "div",

            "links-resource-sdgs"

        );


        record.sdgs.forEach(sdg => {

            const badge = createElement(

                "span",

                "links-sdg-badge",

                `SDG ${sdg}`

            );

            badge.title = sdgs[sdg];

            badge.setAttribute(

                "aria-label",

                `SDG ${sdg}: ${sdgs[sdg]}`

            );

            container.append(badge);

        });

        return container;

    }


    /* ======================================================
       07. FEATURED RESOURCE CARD
    ====================================================== */

    function createFeaturedCard(record) {

        const card = createElement(

            "article",

            "links-featured-card"

        );

        card.dataset.resourceId = record.id;

        card.dataset.category = record.category;

        card.dataset.scope = record.scope;


        const featuredLabel = createElement(

            "span",

            "links-featured-label",

            "Featured Resource"

        );


        const organization = createElement(

            "span",

            "links-resource-organization",

            record.organization

        );


        const title = createElement(

            "h3",

            "links-featured-title",

            record.title

        );


        const description = createElement(

            "p",

            "links-featured-description",

            record.description

        );


        const domain = createElement(

            "span",

            "links-resource-domain",

            new URL(record.url).hostname

        );


        const footer = createElement(

            "div",

            "links-resource-footer"

        );

        footer.append(

            domain,

            createFeaturedLink(record)

        );


        card.append(

            featuredLabel,

            organization,

            title,

            createFeaturedMetadata(record),

            description,

            createFeaturedSDGs(record),

            footer

        );

        return card;

    }


    /* ======================================================
       08. FEATURED RESOURCE RENDERING
    ====================================================== */

    function renderFeaturedResources() {

        const grid = getElement(

            "links-featured-grid"

        );

        const records = api.getFeaturedRecords();

        const fragment =

            document.createDocumentFragment();


        if (records.length === 0) {

            fragment.append(

                createElement(

                    "p",

                    "links-placeholder",

                    "No featured resources are currently available."

                )

            );

        } else {

            records.forEach(record => {

                fragment.append(

                    createFeaturedCard(record)

                );

            });

        }

        grid.replaceChildren(fragment);

        grid.setAttribute("aria-busy", "false");

    }


    /* ======================================================
       09. ACCESSIBLE DISTRIBUTION BAR
    ====================================================== */

    function createDistributionBar(

        count,

        total,

        label,

        fillClass = "links-distribution-fill",

        trackClass = "links-distribution-track"

    ) {

        const percentage = calculatePercentage(

            count,

            total

        );


        const track = createElement(

            "div",

            trackClass

        );


        track.setAttribute("role", "meter");

        track.setAttribute("aria-label", label);

        track.setAttribute("aria-valuemin", "0");

        track.setAttribute(

            "aria-valuemax",

            String(Math.max(total, 1))

        );

        track.setAttribute(

            "aria-valuenow",

            String(count)

        );

        track.setAttribute(

            "aria-valuetext",

            `${count} of ${total} resources, ${formatPercentage(percentage)}`

        );


        const fill = createElement(

            "div",

            fillClass

        );

        fill.style.width = `${percentage}%`;

        fill.setAttribute("aria-hidden", "true");


        track.append(fill);

        return track;

    }


    /* ======================================================
       10. DISTRIBUTION ROW COMPONENT
    ====================================================== */

    function createDistributionRow(item, total) {

        const row = createElement(

            "div",

            "links-distribution-row"

        );

        row.dataset.count = String(item.count);

        row.dataset.percentage = String(

            item.percentage

        );


        if (item.category) {

            row.dataset.category = item.category;

        }


        if (item.scope) {

            row.dataset.scope = item.scope;

        }


        const header = createElement(

            "div",

            "links-distribution-header"

        );


        const label = createElement(

            "span",

            "links-distribution-label",

            item.label

        );


        const value = createElement(

            "span",

            "links-distribution-value",

            `${item.count} (${formatPercentage(item.percentage)})`

        );


        header.append(label, value);


        row.append(

            header,

            createDistributionBar(

                item.count,

                total,

                item.label

            )

        );

        return row;

    }


    /* ======================================================
       11. CATEGORY DISTRIBUTION RENDERING
    ====================================================== */

    function renderCategoryDistribution(summary) {

        const container = getElement(

            "links-category-distribution"

        );

        const fragment =

            document.createDocumentFragment();


        summary.categoryDistribution.forEach(item => {

            fragment.append(

                createDistributionRow(

                    item,

                    summary.totalResources

                )

            );

        });

        container.replaceChildren(fragment);

        container.setAttribute("aria-busy", "false");

    }


    /* ======================================================
       12. GEOGRAPHIC DISTRIBUTION RENDERING
    ====================================================== */

    function renderScopeDistribution(summary) {

        const container = getElement(

            "links-scope-distribution"

        );

        const fragment =

            document.createDocumentFragment();


        summary.scopeDistribution.forEach(item => {

            fragment.append(

                createDistributionRow(

                    item,

                    summary.totalResources

                )

            );

        });

        container.replaceChildren(fragment);

        container.setAttribute("aria-busy", "false");

    }


    /* ======================================================
       13. SDG COVERAGE CARD
    ====================================================== */

    function createSDGCard(item, total) {

        const card = createElement(

            "article",

            "links-sdg-card"

        );

        card.dataset.sdg = String(item.sdg);

        card.dataset.count = String(item.count);

        card.dataset.percentage = String(

            item.percentage

        );


        const number = createElement(

            "span",

            "links-sdg-number",

            `SDG ${item.sdg}`

        );


        const title = createElement(

            "h3",

            "",

            item.name

        );


        const count = createElement(

            "span",

            "links-sdg-count",

            `${item.count} of ${total} resources`

        );


        const percentage = createElement(

            "span",

            "links-sdg-percentage",

            formatPercentage(item.percentage)

        );


        card.append(

            number,

            title,

            count,

            createDistributionBar(

                item.count,

                total,

                `SDG ${item.sdg}: ${item.name}`,

                "links-sdg-fill",

                "links-sdg-track"

            ),

            percentage

        );

        return card;

    }


    /* ======================================================
       14. SDG COVERAGE RENDERING
    ====================================================== */

    function renderSDGDistribution(summary) {

        const container = getElement(

            "links-sdg-distribution"

        );

        const fragment =

            document.createDocumentFragment();


        summary.sdgDistribution.forEach(item => {

            fragment.append(

                createSDGCard(

                    item,

                    summary.totalResources

                )

            );

        });

        container.replaceChildren(fragment);

        container.setAttribute("aria-busy", "false");

    }


    /* ======================================================
       15. COMPLETE ANALYTICS RENDERING
    ====================================================== */

    function renderAnalytics() {

        const summary = getAnalyticsSummary();

        renderFeaturedResources();

        renderCategoryDistribution(summary);

        renderScopeDistribution(summary);

        renderSDGDistribution(summary);

        return summary;

    }


    /* ======================================================
       16. ERROR HANDLING
    ====================================================== */

    function showAnalyticsError(error) {

        console.error(

            "EcoLinks analytics initialization failed:",

            error

        );

        state.initialized = false;


        [

            "links-featured-grid",

            "links-category-distribution",

            "links-scope-distribution",

            "links-sdg-distribution"

        ].forEach(id => {

            const container = getElement(id);

            if (!container) {
                return;
            }

            container.setAttribute(

                "aria-busy",

                "false"

            );

            container.replaceChildren(

                createElement(

                    "p",

                    "links-placeholder",

                    "This section is currently unavailable. Please refresh the page."

                )

            );

        });

    }


    /* ======================================================
       17. PUBLIC ANALYTICS API
    ====================================================== */

    function exposeAnalyticsAPI() {

        window.EcoLinksAnalytics = Object.freeze({

            isInitialized: () =>

                state.initialized,

            getSummary: () =>

                getAnalyticsSummary(),

            getFeaturedPercentage: () =>

                getAnalyticsSummary().featuredPercentage,

            refresh: () =>

                renderAnalytics()

        });

    }


    /* ======================================================
       18. DEVELOPMENT DIAGNOSTICS
    ====================================================== */

    function logDiagnostics(summary) {

        console.log(

            "EcoLinks resource analytics initialized successfully."

        );


        console.table({

            TotalResources: summary.totalResources,

            FeaturedResources: summary.totalFeatured,

            Categories: summary.totalCategories,

            GeographicScopes: summary.totalScopes,

            UniqueSDGs: summary.totalSDGs,

            FeaturedPercentage: formatPercentage(

                summary.featuredPercentage

            )

        });


        console.log("Category distribution:");

        console.table(summary.categoryDistribution);


        console.log("Geographic distribution:");

        console.table(summary.scopeDistribution);


        console.log("SDG coverage:");

        console.table(summary.sdgDistribution);

    }


    /* ======================================================
       19. ANALYTICS INITIALIZATION
    ====================================================== */

    function initializeAnalytics() {

        if (state.initialized) {
            return;
        }

        api = window.EcoLinks;

        if (!api?.isInitialized()) {
            return;
        }


        try {

            validateInterface();

            const summary = renderAnalytics();

            state.initialized = true;

            exposeAnalyticsAPI();

            logDiagnostics(summary);


            document.dispatchEvent(

                new CustomEvent(

                    "ecolinks:analytics-ready",

                    {

                        detail: getAnalyticsSummary()

                    }

                )

            );

        } catch (error) {

            showAnalyticsError(error);

        }

    }


    /* ======================================================
       20. APPLICATION ENTRY POINT
    ====================================================== */

    if (window.EcoLinks?.isInitialized()) {

        initializeAnalytics();

    } else {

        document.addEventListener(

            "ecolinks:ready",

            initializeAnalytics,

            { once: true }

        );

    }

})();

/* ==========================================================
   END OF ECOLINKS RESOURCE ANALYTICS ENGINE
========================================================== */
