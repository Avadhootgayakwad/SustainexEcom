
/* ==========================================================
   SUSTAINEXECOM — ECOLABS
   Scientific Research Explorer Engine
   ========================================================== */

(() => {

    "use strict";


    /* ======================================================
       01. APPLICATION CONFIGURATION
       ====================================================== */

    const CONFIG = Object.freeze({

        dataPath: "assets/data/scientific-studies.json",

        categories: Object.freeze({

            packaging: "Sustainable Packaging",

            biomaterials: "Biomaterials",

            energy: "Renewable Energy",

            water: "Water Technology",

            circular: "Circular Manufacturing",

            carbon: "Carbon Management"

        }),

        maturityLevels: Object.freeze([

            "Commercial",

            "Early commercial",

            "Research and development"

        ]),

        evidenceLevels: Object.freeze([

            "Established research",

            "Emerging research"

        ])

    });


    /* ======================================================
       02. APPLICATION STATE
       ====================================================== */

    const state = {

        studies: [],

        filteredStudies: [],

        activeStudy: null,

        lastFocusedElement: null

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

            element.textContent = text;

        }

        return element;

    }


    function getCategoryName(category) {

        return CONFIG.categories[category] || category;

    }


    function isValidString(value) {

        return (

            typeof value === "string" &&

            value.trim().length > 0

        );

    }


    function isValidHTTPSUrl(value) {

        try {

            const url = new URL(value);

            return url.protocol === "https:";

        } catch {

            return false;

        }

    }


    /* ======================================================
       04. DATA VALIDATION ENGINE
       ====================================================== */

    function validateStudies(data) {

        if (!Array.isArray(data) || data.length === 0) {

            throw new Error(
                "Scientific research dataset must be a non-empty array."
            );

        }

        const requiredStrings = [

            "id",

            "title",

            "category",

            "summary",

            "principle",

            "maturity",

            "evidence",

            "image",

            "source",

            "sourceUrl"

        ];

        const requiredArrays = [

            "benefits",

            "limitations",

            "applications"

        ];

        const ids = new Set();

        data.forEach((study, index) => {

            if (

                !study ||

                typeof study !== "object" ||

                Array.isArray(study)

            ) {

                throw new Error(
                    `Invalid research record at index ${index}.`
                );

            }

            requiredStrings.forEach(field => {

                if (!isValidString(study[field])) {

                    throw new Error(
                        `Invalid field "${field}" in record ${index + 1}.`
                    );

                }

            });

            requiredArrays.forEach(field => {

                if (

                    !Array.isArray(study[field]) ||

                    study[field].length === 0 ||

                    !study[field].every(isValidString)

                ) {

                    throw new Error(
                        `Invalid array "${field}" in ${study.id}.`
                    );

                }

            });

            if (ids.has(study.id)) {

                throw new Error(
                    `Duplicate research ID: ${study.id}`
                );

            }

            ids.add(study.id);

            if (

                !Object.prototype.hasOwnProperty.call(

                    CONFIG.categories,

                    study.category

                )

            ) {

                throw new Error(
                    `Unknown research category: ${study.category}`
                );

            }

            if (!CONFIG.maturityLevels.includes(study.maturity)) {

                throw new Error(
                    `Invalid technology maturity in ${study.id}.`
                );

            }

            if (!CONFIG.evidenceLevels.includes(study.evidence)) {

                throw new Error(
                    `Invalid evidence classification in ${study.id}.`
                );

            }

            if (

                !/^assets\/images\/ecolabs\/[a-z0-9-]+\.webp$/i
                    .test(study.image)

            ) {

                throw new Error(
                    `Invalid local image path in ${study.id}.`
                );

            }

            if (!isValidHTTPSUrl(study.sourceUrl)) {

                throw new Error(
                    `Invalid reference URL in ${study.id}.`
                );

            }

        });

        return data;

    }


    /* ======================================================
       05. FETCH SCIENTIFIC RESEARCH DATA
       ====================================================== */

    async function loadStudies() {

        const loading = getElement("lab-loading");

        const content = getElement("lab-explorer-content");

        loading.hidden = false;

        content.hidden = true;

        try {

            const response = await fetch(CONFIG.dataPath);

            if (!response.ok) {

                throw new Error(
                    `Dataset request failed: HTTP ${response.status}`
                );

            }

            const data = await response.json();

            state.studies = validateStudies(data);

            state.filteredStudies = [...state.studies];

            updateDashboard();

            renderDistributionCharts();

            renderResearchCards();

            loading.hidden = true;

            content.hidden = false;

            console.info(
                "EcoLabs scientific research engine initialized."
            );

            console.table({

                ResearchRecords: state.studies.length,

                Categories: new Set(

                    state.studies.map(study => study.category)

                ).size,

                EstablishedResearch: state.studies.filter(

                    study => study.evidence === "Established research"

                ).length,

                EmergingResearch: state.studies.filter(

                    study => study.evidence === "Emerging research"

                ).length

            });

        } catch (error) {

            state.studies = [];

            state.filteredStudies = [];

            updateDashboard();

            renderDistributionCharts();

            content.hidden = true;

            loading.hidden = false;

            loading.textContent =

                "Unable to load scientific research topics. " +

                "Please refresh the page and check the dataset.";

            loading.classList.add("lab-error-state");

            console.error(
                "EcoLabs initialization error:",
                error
            );

        }

    }


    /* ======================================================
       06. RESEARCH KPI DASHBOARD
       ====================================================== */

    function updateDashboard() {

        const totalStudies = state.studies.length;

        const totalCategories = new Set(

            state.studies.map(study => study.category)

        ).size;

        const established = state.studies.filter(

            study => study.evidence === "Established research"

        ).length;

        const emerging = state.studies.filter(

            study => study.evidence === "Emerging research"

        ).length;

        getElement("lab-total-studies").textContent = totalStudies;

        getElement("lab-total-categories").textContent = totalCategories;

        getElement("lab-established-count").textContent = established;

        getElement("lab-emerging-count").textContent = emerging;

    }


    /* ======================================================
       07. DISTRIBUTION VISUALIZATION ENGINE
       ====================================================== */

    function createDistributionRow(label, count, total, modifier = "") {

        const percentage = total > 0

            ? (count / total) * 100

            : 0;

        const row = createElement(

            "div",

            "lab-distribution-row"

        );

        const heading = createElement(

            "div",

            "lab-distribution-label"

        );

        heading.append(

            createElement("span", "", label),

            createElement(

                "strong",

                "",

                `${count} (${percentage.toFixed(1)}%)`

            )

        );

        const track = createElement(

            "div",

            "lab-distribution-track"

        );

        track.setAttribute("role", "meter");

        track.setAttribute("aria-label", label);

        track.setAttribute("aria-valuemin", "0");

        track.setAttribute("aria-valuemax", "100");

        track.setAttribute(

            "aria-valuenow",

            percentage.toFixed(1)

        );

        track.setAttribute(

            "aria-valuetext",

            `${count} of ${total} research topics, ` +

            `${percentage.toFixed(1)} percent`

        );

        const fill = createElement(

            "div",

            `lab-distribution-fill ${modifier}`.trim()

        );

        fill.style.width = `${percentage}%`;

        fill.setAttribute("aria-hidden", "true");

        track.appendChild(fill);

        row.append(heading, track);

        return row;

    }


    function renderDistributionCharts() {

        const maturityContainer = getElement(

            "lab-maturity-distribution"

        );

        const evidenceContainer = getElement(

            "lab-evidence-distribution"

        );

        maturityContainer.replaceChildren();

        evidenceContainer.replaceChildren();

        const total = state.studies.length;

        if (total === 0) {

            maturityContainer.appendChild(

                createElement("p", "", "No research data available.")

            );

            evidenceContainer.appendChild(

                createElement("p", "", "No research data available.")

            );

            return;

        }

        CONFIG.maturityLevels.forEach(level => {

            const count = state.studies.filter(

                study => study.maturity === level

            ).length;

            let modifier = "";

            if (level === "Early commercial") {

                modifier = "is-emerging";

            }

            if (level === "Research and development") {

                modifier = "is-research";

            }

            maturityContainer.appendChild(

                createDistributionRow(

                    level,

                    count,

                    total,

                    modifier

                )

            );

        });

        CONFIG.evidenceLevels.forEach(level => {

            const count = state.studies.filter(

                study => study.evidence === level

            ).length;

            evidenceContainer.appendChild(

                createDistributionRow(

                    level,

                    count,

                    total,

                    level === "Emerging research"

                        ? "is-emerging"

                        : ""

                )

            );

        });

    }


    /* ======================================================
       08. RESEARCH CLASSIFICATION BADGES
       ====================================================== */

    function createMaturityBadge(maturity) {

        const badge = createElement(

            "span",

            "lab-maturity-badge",

            maturity

        );

        if (maturity === "Early commercial") {

            badge.classList.add("is-early");

        }

        if (maturity === "Research and development") {

            badge.classList.add("is-research");

        }

        return badge;

    }


    function createEvidenceBadge(evidence) {

        const badge = createElement(

            "span",

            "lab-evidence-badge",

            evidence

        );

        if (evidence === "Emerging research") {

            badge.classList.add("is-emerging");

        }

        return badge;

    }


    /* ======================================================
       09. DYNAMIC RESEARCH CARD GENERATOR
       ====================================================== */

    function createResearchCard(study) {

        const card = createElement(

            "article",

            "lab-research-card"

        );

        card.dataset.studyId = study.id;

        card.dataset.category = study.category;

        const imageWrapper = createElement(

            "div",

            "lab-research-image"

        );

        const image = createElement("img");

        image.src = study.image;

        image.alt = `Illustrative image for ${study.title}`;

        image.width = 800;

        image.height = 600;

        image.loading = "lazy";

        image.decoding = "async";

        imageWrapper.appendChild(image);

        const body = createElement(

            "div",

            "lab-research-body"

        );

        const category = createElement(

            "span",

            "lab-category-label",

            getCategoryName(study.category)

        );

        const title = createElement(

            "h3",

            "",

            study.title

        );

        const meta = createElement(

            "div",

            "lab-research-meta"

        );

        meta.append(

            createMaturityBadge(study.maturity),

            createEvidenceBadge(study.evidence)

        );

        const summary = createElement(

            "p",

            "lab-research-summary",

            study.summary

        );

        const source = createElement(

            "div",

            "lab-research-source"

        );

        source.append(

            createElement("strong", "", "Reference organization"),

            createElement("span", "", study.source)

        );

        const button = createElement(

            "button",

            "btn btn-secondary lab-details-button",

            "Explore Research"

        );

        button.type = "button";

        button.setAttribute(

            "aria-label",

            `Explore research: ${study.title}`

        );

        button.setAttribute("aria-haspopup", "dialog");

        button.setAttribute(

            "aria-controls",

            "lab-research-dialog"

        );

        button.addEventListener("click", () => {

            openResearchDialog(study);

        });

        body.append(

            category,

            title,

            meta,

            summary,

            source,

            button

        );

        card.append(imageWrapper, body);

        return card;

    }


    /* ======================================================
       10. EMPTY SEARCH RESULTS
       ====================================================== */

    function createEmptyState() {

        const empty = createElement(

            "div",

            "lab-empty-state"

        );

        const title = createElement(

            "h3",

            "",

            "No matching research topics"

        );

        const description = createElement(

            "p",

            "",

            "Try a different search term or change the selected filters."

        );

        const button = createElement(

            "button",

            "btn btn-secondary",

            "Clear All Filters"

        );

        button.type = "button";

        button.style.marginTop = "1.25rem";

        button.addEventListener("click", () => {

            resetFilters();

            getElement("lab-search").focus();

        });

        empty.append(title, description, button);

        return empty;

    }


    /* ======================================================
       11. RESEARCH CARD RENDERING
       ====================================================== */

    function renderResearchCards() {

        const grid = getElement("lab-research-grid");

        const resultCount = getElement("lab-result-count");

        grid.replaceChildren();

        const count = state.filteredStudies.length;

        resultCount.textContent =

            `Showing ${count} of ${state.studies.length} research topics`;

        if (count === 0) {

            grid.appendChild(createEmptyState());

            return;

        }

        const fragment = document.createDocumentFragment();

        state.filteredStudies.forEach(study => {

            fragment.appendChild(

                createResearchCard(study)

            );

        });

        grid.appendChild(fragment);

    }


    /* ======================================================
       12. LIVE SEARCH AND COMBINED FILTERING
       ====================================================== */

    function applyFilters() {

        const query = getElement("lab-search")

            .value

            .trim()

            .toLowerCase();

        const category = getElement("lab-category").value;

        const maturity = getElement("lab-maturity").value;

        const evidence = getElement("lab-evidence").value;

        const searchTerms = query

            .split(/\s+/)

            .filter(Boolean);

        state.filteredStudies = state.studies.filter(study => {

            const searchableContent = [

                study.id,

                study.title,

                getCategoryName(study.category),

                study.summary,

                study.principle,

                ...study.benefits,

                ...study.limitations,

                ...study.applications,

                study.maturity,

                study.evidence,

                study.source

            ]

                .join(" ")

                .toLowerCase();

            const matchesSearch = searchTerms.every(

                term => searchableContent.includes(term)

            );

            const matchesCategory =

                category === "all" ||

                study.category === category;

            const matchesMaturity =

                maturity === "all" ||

                study.maturity === maturity;

            const matchesEvidence =

                evidence === "all" ||

                study.evidence === evidence;

            return (

                matchesSearch &&

                matchesCategory &&

                matchesMaturity &&

                matchesEvidence

            );

        });

        renderResearchCards();

    }


    /* ======================================================
       13. RESET FILTERS
       ====================================================== */

    function resetFilters() {

        getElement("lab-search").value = "";

        getElement("lab-category").value = "all";

        getElement("lab-maturity").value = "all";

        getElement("lab-evidence").value = "all";

        applyFilters();

    }


    /* ======================================================
       14. RESEARCH DETAILS UTILITIES
       ====================================================== */

    function createDetailsSection(title, content) {

        const section = createElement(

            "section",

            "lab-dialog-section"

        );

        section.appendChild(

            createElement("h3", "", title)

        );

        if (Array.isArray(content)) {

            const list = createElement("ul");

            content.forEach(item => {

                list.appendChild(

                    createElement("li", "", item)

                );

            });

            section.appendChild(list);

        } else {

            section.appendChild(

                createElement("p", "", content)

            );

        }

        return section;

    }


    function createReferencePanel(study) {

        const panel = createElement(

            "div",

            "lab-dialog-reference"

        );

        const heading = createElement(

            "h3",

            "",

            "Further Research"

        );

        const link = createElement(

            "a",

            "",

            study.source

        );

        link.href = study.sourceUrl;

        link.target = "_blank";

        link.rel = "noopener noreferrer";

        const note = createElement(

            "p",

            "",

            "This organization portal is a starting point for " +

            "further research, not a verified citation for every claim."

        );

        panel.append(heading, link, note);

        return panel;

    }


    /* ======================================================
       15. INTERACTIVE RESEARCH DETAILS DIALOG
       ====================================================== */

    function openResearchDialog(study) {

        const dialog = getElement("lab-research-dialog");

        const content = getElement("lab-dialog-content");

        if (dialog.open) {

            return;

        }

        state.activeStudy = study;

        state.lastFocusedElement = document.activeElement;

        content.replaceChildren();

        const title = createElement(

            "h2",

            "",

            study.title

        );

        title.id = "lab-dialog-title";

        const meta = createElement(

            "div",

            "lab-research-meta"

        );

        meta.append(

            createElement(

                "span",

                "lab-category-label",

                getCategoryName(study.category)

            ),

            createMaturityBadge(study.maturity),

            createEvidenceBadge(study.evidence)

        );

        const image = createElement(

            "img",

            "lab-dialog-image"

        );

        image.src = study.image;

        image.alt = `Illustrative image for ${study.title}`;

        image.width = 800;

        image.height = 600;

        const summary = createElement(

            "p",

            "lab-dialog-summary",

            study.summary

        );

        const principle = createDetailsSection(

            "Scientific Principle",

            study.principle

        );

        const detailsGrid = createElement(

            "div",

            "lab-dialog-grid"

        );

        detailsGrid.append(

            createDetailsSection(

                "Potential Environmental Benefits",

                study.benefits

            ),

            createDetailsSection(

                "Limitations and Trade-offs",

                study.limitations

            )

        );

        const applications = createDetailsSection(

            "Practical Applications",

            study.applications

        );

        const reference = createReferencePanel(study);

        content.append(

            title,

            meta,

            image,

            summary,

            principle,

            detailsGrid,

            applications,

            reference

        );

        dialog.showModal();

        getElement("lab-dialog-close").focus();

    }


    function closeResearchDialog() {

        const dialog = getElement("lab-research-dialog");

        if (dialog.open) {

            dialog.close();

        }

    }


    /* ======================================================
       16. EVENT LISTENERS
       ====================================================== */

    function initializeControls() {

        getElement("lab-search").addEventListener(

            "input",

            applyFilters

        );

        [

            "lab-category",

            "lab-maturity",

            "lab-evidence"

        ].forEach(id => {

            getElement(id).addEventListener(

                "change",

                applyFilters

            );

        });

        getElement("lab-reset-filters").addEventListener(

            "click",

            resetFilters

        );

        getElement("lab-dialog-close").addEventListener(

            "click",

            closeResearchDialog

        );

        const dialog = getElement("lab-research-dialog");

        dialog.addEventListener("close", () => {

            state.activeStudy = null;

            if (

                state.lastFocusedElement &&

                state.lastFocusedElement.isConnected

            ) {

                state.lastFocusedElement.focus();

            } else {

                getElement("lab-search").focus();

            }

            state.lastFocusedElement = null;

        });

        dialog.addEventListener("click", event => {

            if (event.target !== dialog) {

                return;

            }

            const bounds = dialog.getBoundingClientRect();

            const outside =

                event.clientX < bounds.left ||

                event.clientX > bounds.right ||

                event.clientY < bounds.top ||

                event.clientY > bounds.bottom;

            if (outside) {

                closeResearchDialog();

            }

        });

    }


    /* ======================================================
       17. APPLICATION INITIALIZATION
       ====================================================== */

    function initializeEcoLabs() {

        const requiredElements = [

            "lab-loading",

            "lab-explorer-content",

            "lab-total-studies",

            "lab-total-categories",

            "lab-established-count",

            "lab-emerging-count",

            "lab-maturity-distribution",

            "lab-evidence-distribution",

            "lab-search",

            "lab-category",

            "lab-maturity",

            "lab-evidence",

            "lab-reset-filters",

            "lab-result-count",

            "lab-research-grid",

            "lab-research-dialog",

            "lab-dialog-close",

            "lab-dialog-content"

        ];

        const missing = requiredElements.filter(

            id => !getElement(id)

        );

        if (missing.length > 0) {

            console.error(

                "EcoLabs missing required HTML elements:",

                missing

            );

            return;

        }

        initializeControls();

        loadStudies();

    }


    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initializeEcoLabs,

            { once: true }

        );

    } else {

        initializeEcoLabs();

    }


})();


/* ==========================================================
   SUSTAINEXECOM — ECOLABS
   Scientific Material Comparison Engine
   ========================================================== */

(() => {

    "use strict";


    /* ======================================================
       01. MATERIAL KNOWLEDGE BASE
       ====================================================== */

    const MATERIALS = Object.freeze({

        cellulose: {

            name: "Cellulose-Based Materials",

            classification: "Plant-derived material",

            feedstock:
                "Wood pulp, agricultural residues and other plant fibres.",

            maturity: "Commercial",

            applications: [

                "Paper and fibre packaging",

                "Moulded protective packaging",

                "Selected disposable containers"

            ],

            benefits: [

                "Renewable feedstock potential",

                "Compatibility with selected paper recycling systems",

                "Potential replacement of some plastic products"

            ],

            limitations: [

                "Sensitivity to moisture",

                "Coatings may reduce recyclability",

                "Environmental impacts associated with fibre sourcing"

            ],

            endOfLife:
                "Recycling or suitable composting may be possible, depending on coatings, contamination and local infrastructure.",

            lifecycle:
                "Environmental performance depends on forestry or agricultural practices, processing energy, water consumption and product design."

        },


        mycelium: {

            name: "Mycelium Composites",

            classification: "Biological composite",

            feedstock:
                "Fungal mycelium combined with suitable organic substrates.",

            maturity: "Early commercial",

            applications: [

                "Protective packaging",

                "Interior design materials",

                "Selected non-structural insulation products"

            ],

            benefits: [

                "Potential utilization of agricultural residues",

                "Alternative to selected foam packaging products",

                "Potential biodegradability under suitable conditions"

            ],

            limitations: [

                "Moisture resistance challenges",

                "Variability in mechanical properties",

                "Production consistency and scaling requirements"

            ],

            endOfLife:
                "Biological treatment or composting may be appropriate for suitable formulations without incompatible additives.",

            lifecycle:
                "Performance depends on substrate sourcing, production energy, drying requirements, durability and disposal conditions."

        },


        algae: {

            name: "Algae-Derived Bioplastics",

            classification: "Emerging biomaterial",

            feedstock:
                "Algal biomass, extracted biological compounds and polymer blends.",

            maturity: "Research and development",

            applications: [

                "Experimental packaging",

                "Biopolymer composites",

                "Sustainable material research"

            ],

            benefits: [

                "Alternative biological feedstocks",

                "Potential reduction in fossil-derived inputs",

                "Opportunities for integrated biomass utilization"

            ],

            limitations: [

                "Extraction and processing costs",

                "Material performance variability",

                "Limited deployment for many formulations"

            ],

            endOfLife:
                "Disposal requirements depend on the complete polymer formulation. Algae content alone does not guarantee biodegradability.",

            lifecycle:
                "Environmental impacts depend on cultivation systems, nutrient requirements, processing energy, water use and material composition."

        },


        pla: {

            name: "Polylactic Acid (PLA)",

            classification: "Bio-based thermoplastic polymer",

            feedstock:
                "Typically produced from lactic acid derived through fermentation of plant sugars.",

            maturity: "Commercial",

            applications: [

                "Selected food packaging",

                "Disposable service products",

                "3D printing materials"

            ],

            benefits: [

                "Renewable feedstock potential",

                "Alternative to selected fossil-derived polymers",

                "Industrial composting potential for suitable certified products"

            ],

            limitations: [

                "Heat resistance limitations in some grades",

                "Industrial composting infrastructure requirements",

                "Agricultural land and resource requirements"

            ],

            endOfLife:
                "Suitable certified PLA products may be industrially compostable where accepted. Ordinary PLA should not be assumed to biodegrade rapidly in soil, water or home compost.",

            lifecycle:
                "Environmental performance depends on agricultural production, polymer manufacturing, transportation, product lifespan and disposal infrastructure."

        },


        pet: {

            name: "Conventional PET Plastic",

            classification: "Conventional thermoplastic polyester",

            feedstock:
                "Typically fossil-derived chemical feedstocks used in polyester manufacturing.",

            maturity: "Commercial",

            applications: [

                "Beverage bottles",

                "Food packaging",

                "Polyester textile fibres"

            ],

            benefits: [

                "High strength relative to material weight",

                "Durability and useful barrier properties",

                "Established recycling infrastructure in some regions"

            ],

            limitations: [

                "Dependence on conventional fossil-derived feedstocks",

                "Persistent environmental waste when improperly discarded",

                "Recycling depends on collection and material quality"

            ],

            endOfLife:
                "Mechanical or other suitable recycling pathways may recover PET where collection, sorting and processing systems are available.",

            lifecycle:
                "Environmental performance depends on manufacturing energy, packaging weight, transportation, product reuse and actual recycling rates."

        },


        "recycled-pet": {

            name: "Recycled PET",

            classification: "Recovered thermoplastic polyester",

            feedstock:
                "Recovered post-consumer or post-industrial PET materials.",

            maturity: "Commercial",

            applications: [

                "Recycled-content packaging",

                "Polyester textile fibres",

                "Selected industrial products"

            ],

            benefits: [

                "Potential reduction in virgin PET demand",

                "Recovery of value from existing plastic waste",

                "Support for circular material systems"

            ],

            limitations: [

                "Contamination and sorting challenges",

                "Material quality constraints",

                "Collection and processing infrastructure requirements"

            ],

            endOfLife:
                "Further recycling may be possible depending on material quality, product design and available recycling systems.",

            lifecycle:
                "Environmental performance depends on collection efficiency, processing energy, material losses and the extent to which recycled PET replaces virgin material."

        }

    });


    /* ======================================================
       02. COMPARISON FIELD CONFIGURATION
       ====================================================== */

    const FIELDS = Object.freeze([

        {
            key: "classification",
            label: "Material Classification"
        },

        {
            key: "feedstock",
            label: "Raw Material Feedstock"
        },

        {
            key: "maturity",
            label: "Technology Maturity"
        },

        {
            key: "applications",
            label: "Typical Applications"
        },

        {
            key: "benefits",
            label: "Potential Environmental Benefits"
        },

        {
            key: "limitations",
            label: "Practical Limitations"
        },

        {
            key: "endOfLife",
            label: "End-of-Life Management"
        },

        {
            key: "lifecycle",
            label: "Lifecycle Considerations"
        }

    ]);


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

            element.textContent = text;

        }

        return element;

    }


    /* ======================================================
       04. MATERIAL DATA VALIDATION
       ====================================================== */

    function validateMaterials() {

        const materialEntries = Object.entries(MATERIALS);

        if (materialEntries.length !== 6) {

            throw new Error(
                "Material knowledge base must contain six materials."
            );

        }

        materialEntries.forEach(([id, material]) => {

            if (

                typeof material.name !== "string" ||

                material.name.trim() === ""

            ) {

                throw new Error(
                    `Invalid material name: ${id}`
                );

            }

            FIELDS.forEach(field => {

                const value = material[field.key];

                if (Array.isArray(value)) {

                    if (

                        value.length === 0 ||

                        !value.every(item =>

                            typeof item === "string" &&

                            item.trim().length > 0

                        )

                    ) {

                        throw new Error(
                            `Invalid ${field.key} in ${id}`
                        );

                    }

                } else if (

                    typeof value !== "string" ||

                    value.trim().length === 0

                ) {

                    throw new Error(
                        `Missing ${field.key} in ${id}`
                    );

                }

            });

        });

        return true;

    }


    /* ======================================================
       05. COMPARISON FIELD GENERATOR
       ====================================================== */

    function createComparisonField(label, value) {

        const field = createElement(

            "section",

            "lab-comparison-field"

        );

        const heading = createElement(

            "h4",

            "",

            label

        );

        field.appendChild(heading);

        if (Array.isArray(value)) {

            const list = createElement("ul");

            value.forEach(item => {

                list.appendChild(

                    createElement("li", "", item)

                );

            });

            field.appendChild(list);

        } else {

            field.appendChild(

                createElement("p", "", value)

            );

        }

        return field;

    }


    /* ======================================================
       06. MATERIAL COMPARISON CARD
       ====================================================== */

    function createMaterialCard(materialId, material) {

        const card = createElement(

            "article",

            "lab-comparison-card"

        );

        card.dataset.materialId = materialId;

        const heading = createElement(

            "h3",

            "",

            material.name

        );

        card.appendChild(heading);

        FIELDS.forEach(field => {

            card.appendChild(

                createComparisonField(

                    field.label,

                    material[field.key]

                )

            );

        });

        return card;

    }


    /* ======================================================
       07. COMPARISON STATUS MANAGEMENT
       ====================================================== */

    function updateStatus(message, isError = false) {

        const status = getElement(

            "lab-comparison-status"

        );

        status.textContent = message;

        status.classList.toggle(

            "is-error",

            isError

        );

    }


    function clearComparison() {

        const result = getElement(

            "lab-comparison-result"

        );

        result.replaceChildren();

        result.hidden = true;

    }


    /* ======================================================
       08. MATERIAL COMPARISON ENGINE
       ====================================================== */

    function compareMaterials() {

        const firstId = getElement(

            "lab-material-a"

        ).value;

        const secondId = getElement(

            "lab-material-b"

        ).value;

        const result = getElement(

            "lab-comparison-result"

        );


        // Validate selected material IDs.

        const validFirst = Object.prototype.hasOwnProperty.call(

            MATERIALS,

            firstId

        );

        const validSecond = Object.prototype.hasOwnProperty.call(

            MATERIALS,

            secondId

        );

        if (!validFirst || !validSecond) {

            clearComparison();

            updateStatus(

                "Please select two valid materials.",

                true

            );

            return;

        }


        // Prevent comparison of identical materials.

        if (firstId === secondId) {

            clearComparison();

            updateStatus(

                "Please select two different materials to compare.",

                true

            );

            return;

        }


        // Retrieve material records.

        const firstMaterial = MATERIALS[firstId];

        const secondMaterial = MATERIALS[secondId];


        // Generate comparison cards.

        const fragment = document.createDocumentFragment();

        fragment.append(

            createMaterialCard(

                firstId,

                firstMaterial

            ),

            createMaterialCard(

                secondId,

                secondMaterial

            )

        );


        // Render the comparison.

        result.replaceChildren(fragment);

        result.hidden = false;

        updateStatus(

            `Comparing ${firstMaterial.name} with ` +

            `${secondMaterial.name} across ${FIELDS.length} attributes.`

        );

    }


    /* ======================================================
       09. SELECTION CHANGE HANDLING
       ====================================================== */

    function handleSelectionChange() {

        clearComparison();

        const firstId = getElement(

            "lab-material-a"

        ).value;

        const secondId = getElement(

            "lab-material-b"

        ).value;

        if (firstId === secondId) {

            updateStatus(

                "Select two different materials to continue.",

                true

            );

            return;

        }

        updateStatus(

            "Selection updated. Click Compare Materials " +

            "to generate the comparison."

        );

    }


    /* ======================================================
       10. APPLICATION INITIALIZATION
       ====================================================== */

    function initializeMaterialComparison() {

        const requiredElements = [

            "lab-material-a",

            "lab-material-b",

            "lab-compare-button",

            "lab-comparison-status",

            "lab-comparison-result"

        ];

        const missing = requiredElements.filter(

            id => !getElement(id)

        );

        if (missing.length > 0) {

            console.error(

                "Material comparison missing elements:",

                missing

            );

            return;

        }

        try {

            validateMaterials();

            const firstSelect = getElement(

                "lab-material-a"

            );

            const secondSelect = getElement(

                "lab-material-b"

            );

            const compareButton = getElement(

                "lab-compare-button"

            );


            // Validate dropdown options.

            [firstSelect, secondSelect].forEach(select => {

                const options = Array.from(

                    select.options

                ).map(option => option.value);

                const validOptions =

                    options.length === Object.keys(MATERIALS).length &&

                    new Set(options).size === options.length &&

                    options.every(value =>

                        Object.prototype.hasOwnProperty.call(

                            MATERIALS,

                            value

                        )

                    );

                if (!validOptions) {

                    throw new Error(

                        `Invalid material options in ${select.id}`

                    );

                }

            });


            // Register interaction events.

            compareButton.addEventListener(

                "click",

                compareMaterials

            );

            firstSelect.addEventListener(

                "change",

                handleSelectionChange

            );

            secondSelect.addEventListener(

                "change",

                handleSelectionChange

            );


            // Connect the button to its result container.

            compareButton.setAttribute(

                "aria-controls",

                "lab-comparison-result"

            );


            // Generate the default comparison.

            compareMaterials();

            console.info(

                "EcoLabs material comparison engine initialized."

            );

            console.table({

                AvailableMaterials: Object.keys(MATERIALS).length,

                ComparisonAttributes: FIELDS.length,

                UniqueMaterialPairs: 15,

                OrderedMaterialPairs: 30

            });

        } catch (error) {

            clearComparison();

            updateStatus(

                "Material comparison could not be initialized.",

                true

            );

            getElement("lab-compare-button").disabled = true;

            console.error(

                "EcoLabs material comparison error:",

                error

            );

        }

    }


    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initializeMaterialComparison,

            { once: true }

        );

    } else {

        initializeMaterialComparison();

    }


})();
