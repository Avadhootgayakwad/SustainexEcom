/* ==========================================================
   SUSTAINEXECOM — ECOSTEPS ENGINE
   Interactive Sustainable Lifestyle Tracking Platform

   Modules:
   01. Configuration
   02. Application State
   03. Utility Functions
   04. Data Validation
   05. Data Loading
   06. Search and Filtering
   07. Dynamic Card Generation
   08. Progress Analytics
   09. Reset Management
   10. Event Management
   11. Application Initialization
========================================================== */

(() => {

    "use strict";


    /* ======================================================
       01. CONFIGURATION
    ====================================================== */

    const CONFIG = Object.freeze({

       dataPath: "assets/data/eco-actions.json",

        storageKey: "sustainex-ecom-ecosteps-v1",

        categories: Object.freeze({

            shopping: "Responsible Shopping",

            waste: "Waste Management",

            water: "Water Conservation",

            energy: "Energy Conservation",

            transport: "Sustainable Transport",

            food: "Food Waste Prevention"

        })

    });


    /* ======================================================
       02. APPLICATION STATE
    ====================================================== */

    const state = {

    actions: [],

    completedActions: new Set(),

    activeDate: getLocalDate(),

    storageAvailable: true

};


    /* ======================================================
       03. UTILITY FUNCTIONS
    ====================================================== */

    function getElement(id) {

        return document.getElementById(id);

    }


    function createElement(tag, className = "", content = "") {

        const element = document.createElement(tag);

        if (className) {

            element.className = className;

        }

        if (content) {

            element.textContent = content;

        }

        return element;

    }


    function getLocalDate() {

        const now = new Date();

        const year = now.getFullYear();

        const month = String(
            now.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            now.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;

    }


    function updateDateLabel() {

        const formattedDate = new Intl.DateTimeFormat(
            "en-IN",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        ).format(new Date());

        getElement("eco-date").textContent = formattedDate;

    }


    function checkDateChange() {

    const currentDate = getLocalDate();

    if (currentDate !== state.activeDate) {

        state.activeDate = currentDate;

        state.completedActions.clear();

        loadProgress();

        saveProgress();

        updateDateLabel();

        return true;

    }

    return false;

}


    /* ======================================================
   LOCALSTORAGE PERSISTENCE ENGINE
====================================================== */

function showStorageWarning(error) {

    state.storageAvailable = false;

    const storageStatus = getElement("eco-storage-status");

    if (storageStatus) {

        storageStatus.textContent =
            "Browser storage is unavailable. Activities can still be tracked during this page session, but progress may be lost after refreshing.";

    }

    console.warn(
        "EcoSteps storage warning:",
        error
    );

}


function loadProgress() {

    state.completedActions.clear();

    if (!state.storageAvailable) {

        return;

    }

    let storedData;

    try {

        storedData = localStorage.getItem(
            CONFIG.storageKey
        );

    } catch (error) {

        showStorageWarning(error);

        return;

    }


    if (!storedData) {

        return;

    }


    let savedProgress;

    try {

        savedProgress = JSON.parse(storedData);

    } catch (error) {

        console.warn(
            "Invalid saved EcoSteps data. Starting a fresh checklist.",
            error
        );

        saveProgress();

        return;

    }


    /* VALIDATE STORAGE STRUCTURE */

    if (

        !savedProgress ||

        typeof savedProgress !== "object" ||

        savedProgress.date !== state.activeDate ||

        !Array.isArray(savedProgress.completed)

    ) {

        saveProgress();

        return;

    }


    /* VALIDATE SAVED ACTIVITY IDS */

    const validActivityIds = new Set(

        state.actions.map(action => action.id)

    );


    const validCompletedActions =

        savedProgress.completed.filter(id =>

            typeof id === "string" &&

            validActivityIds.has(id)

        );


    state.completedActions = new Set(

        validCompletedActions

    );

}


function saveProgress() {

    if (!state.storageAvailable) {

        return false;

    }


    const progressData = {

        date: state.activeDate,

        completed: [...state.completedActions]

    };


    try {

        localStorage.setItem(

            CONFIG.storageKey,

            JSON.stringify(progressData)

        );

        return true;

    } catch (error) {

        showStorageWarning(error);

        return false;

    }

}


function initializeStorage() {

    try {

        const testKey =
            `${CONFIG.storageKey}-test`;

        localStorage.setItem(testKey, "available");

        localStorage.removeItem(testKey);

        state.storageAvailable = true;


        getElement("eco-storage-status").textContent =
            "Your daily progress is stored locally in this browser. No account or personal information is required.";


        loadProgress();

        saveProgress();

    } catch (error) {

        showStorageWarning(error);

    }

}

    /* ======================================================
       04. DATA VALIDATION
    ====================================================== */

    function validateActions(data) {

        if (!Array.isArray(data) || data.length === 0) {

            throw new Error(
                "EcoSteps dataset must be a non-empty array."
            );

        }

        const requiredFields = [

            "id",
            "category",
            "title",
            "description",
            "benefit",
            "difficulty"

        ];

        const uniqueIds = new Set();

        data.forEach((action, index) => {

            if (!action || typeof action !== "object") {

                throw new Error(
                    `Invalid activity at position ${index + 1}.`
                );

            }

            requiredFields.forEach(field => {

                if (
                    typeof action[field] !== "string" ||
                    action[field].trim() === ""
                ) {

                    throw new Error(
                        `Invalid field "${field}" at activity ${index + 1}.`
                    );

                }

            });


            if (uniqueIds.has(action.id)) {

                throw new Error(
                    `Duplicate activity ID: ${action.id}`
                );

            }

            uniqueIds.add(action.id);


            if (
                !Object.hasOwn(
                    CONFIG.categories,
                    action.category
                )
            ) {

                throw new Error(
                    `Unknown activity category: ${action.category}`
                );

            }

        });

        return true;

    }


    /* ======================================================
       05. DATA LOADING
    ====================================================== */

    async function loadActions() {

        const loading = getElement("eco-loading");

        try {

            const response = await fetch(CONFIG.dataPath);

            if (!response.ok) {

                throw new Error(
                    `Dataset request failed: HTTP ${response.status}`
                );

            }

            const data = await response.json();

            validateActions(data);

            state.actions = data;

state.activeDate = getLocalDate();

updateDateLabel();

initializeStorage();

initializeControls();

            loading.hidden = true;

            getElement("eco-tracker-content").hidden = false;


            renderWorkspace();

            console.info(
                "SustainexEcom EcoSteps initialized successfully."
            );

            console.table({

                totalActions: state.actions.length,

                totalCategories: new Set(
                    state.actions.map(action => action.category)
                ).size,

                validation: "PASSED",

                status: "READY"

            });

        } catch (error) {

            loading.hidden = false;

            getElement("eco-tracker-content").hidden = true;

            loading.textContent =
                "Unable to load sustainable activities. Please refresh the page or check the activity dataset.";

            console.error(
                "EcoSteps initialization failed:",
                error
            );

        }

    }


    /* ======================================================
       06. SEARCH AND FILTERING ENGINE
    ====================================================== */

    function getFilteredActions() {

        const searchQuery = getElement("eco-search")
            .value
            .trim()
            .toLowerCase();

        const selectedCategory =
            getElement("eco-category").value;

        const pendingOnly =
            getElement("eco-pending-only").checked;


        return state.actions.filter(action => {

            const searchableContent = [

                action.title,

                action.description,

                action.benefit,

                action.difficulty,

                CONFIG.categories[action.category]

            ].join(" ").toLowerCase();


            const matchesSearch =
                searchableContent.includes(searchQuery);


            const matchesCategory =

                selectedCategory === "all" ||

                action.category === selectedCategory;


            const matchesCompletion =

                !pendingOnly ||

                !state.completedActions.has(action.id);


            return (

                matchesSearch &&

                matchesCategory &&

                matchesCompletion

            );

        });

    }


    /* ======================================================
       07. DYNAMIC ACTIVITY CARD GENERATION
    ====================================================== */

    function createActionCard(action) {

        const isCompleted =
            state.completedActions.has(action.id);


        /* CARD CONTAINER */

        const card = createElement(
            "article",
            "eco-action-card"
        );

        card.dataset.actionId = action.id;

        card.classList.toggle(
            "is-completed",
            isCompleted
        );


        /* CARD METADATA */

        const metadata = createElement(
            "div",
            "eco-action-meta"
        );

        const category = createElement(

            "span",

            "eco-action-category",

            CONFIG.categories[action.category]

        );

        const difficulty = createElement(

            "span",

            "eco-action-difficulty",

            action.difficulty

        );

        metadata.append(category, difficulty);


        /* ACTIVITY TITLE */

        const title = createElement(

            "h3",

            "",

            action.title

        );


        /* ACTIVITY DESCRIPTION */

        const description = createElement(

            "p",

            "eco-action-description",

            action.description

        );


        /* ENVIRONMENTAL BENEFIT */

        const benefit = createElement(

            "div",

            "eco-action-benefit"

        );

        const benefitHeading = createElement(

            "strong",

            "",

            "Environmental Benefit"

        );

        const benefitDescription = createElement(

            "p",

            "",

            action.benefit

        );

        benefit.append(

            benefitHeading,

            benefitDescription

        );


        /* COMPLETION CONTROL */

        const completionLabel = createElement(

            "label",

            "eco-action-check"

        );

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";

        checkbox.checked = isCompleted;

        checkbox.setAttribute(

            "aria-label",

            `Complete activity: ${action.title}`

        );


        const completionText = createElement(

            "span",

            "",

            isCompleted

                ? "Completed"

                : "Mark as completed"

        );


        checkbox.addEventListener("change", () => {

            const dateChanged = checkDateChange();

            if (checkbox.checked) {

    state.completedActions.add(action.id);

} else {

    state.completedActions.delete(action.id);

}


saveProgress();

updateProgress();


            if (

                dateChanged ||

                getElement("eco-pending-only").checked

            ) {

                renderActions();

                getElement("eco-pending-only").focus();

                return;

            }


            card.classList.toggle(

                "is-completed",

                checkbox.checked

            );


            completionText.textContent = checkbox.checked

                ? "Completed"

                : "Mark as completed";

        });


        completionLabel.append(

            checkbox,

            completionText

        );


        /* ASSEMBLE CARD */

        card.append(

            metadata,

            title,

            description,

            benefit,

            completionLabel

        );

        return card;

    }


    function renderActions() {

        const grid = getElement("eco-actions-grid");

        const filteredActions = getFilteredActions();

        grid.replaceChildren();


        getElement("eco-result-count").textContent =

            `Showing ${filteredActions.length} of ${state.actions.length} activities`;


        if (filteredActions.length === 0) {

            const emptyState = createElement(

                "div",

                "eco-empty"

            );

            const heading = createElement(

                "h3",

                "",

                "No matching activities"

            );

            const message = createElement(

                "p",

                "",

                "Try changing your search or category filters."

            );

            emptyState.append(heading, message);

            grid.appendChild(emptyState);

            return;

        }


        const fragment = document.createDocumentFragment();


        filteredActions.forEach(action => {

            fragment.appendChild(

                createActionCard(action)

            );

        });


        grid.appendChild(fragment);

    }


    /* ======================================================
       08. PROGRESS ANALYTICS ENGINE
    ====================================================== */

    function updateProgress() {

        const total = state.actions.length;

        const completed = state.completedActions.size;

        const remaining = Math.max(

            total - completed,

            0

        );


        const percentage = total > 0

            ? Math.round((completed / total) * 100)

            : 0;


        /* KPI VALUES */

        getElement("eco-total").textContent = total;

        getElement("eco-completed").textContent = completed;

        getElement("eco-remaining").textContent = remaining;

        getElement("eco-percentage").textContent =
            `${percentage}%`;


        /* PROGRESS BAR */

        getElement("eco-progress-label").textContent =
            `${percentage}%`;

        getElement("eco-progress-fill").style.width =
            `${percentage}%`;


        getElement("eco-progress-track").setAttribute(

            "aria-valuenow",

            String(percentage)

        );


        /* PROGRESS FEEDBACK */

        let message;

        if (completed === 0) {

            message =
                "Start with an action that works for you.";

        } else if (percentage < 25) {

            message =
                "Every practical action is a step toward more responsible habits.";

        } else if (percentage < 50) {

            message =
                "You are building awareness through everyday decisions.";

        } else if (percentage < 75) {

            message =
                "You have completed several activities. Continue at your own pace.";

        } else if (percentage < 100) {

            message =
                "You have explored many sustainable habits today.";

        } else {

            message =
                "You have completed today's entire checklist. Take time to reflect on the habits that work for you.";

        }


        getElement("eco-message").textContent = message;

    }


    function renderWorkspace() {

        updateProgress();

        renderActions();

    }


    /* ======================================================
       09. RESET MANAGEMENT
    ====================================================== */

    function resetProgress() {

        if (checkDateChange()) {

            renderWorkspace();

            return;

        }


        if (state.completedActions.size === 0) {

            getElement("eco-message").textContent =
                "There are no completed activities to reset.";

            return;

        }


        const confirmed = window.confirm(

            "Reset all completed EcoSteps activities for today?"

        );


        if (!confirmed) {

            return;

        }


        state.completedActions.clear();

        saveProgress();

        renderWorkspace();

        getElement("eco-message").textContent =
            "Your daily activity progress has been reset.";

    }


    /* ======================================================
       10. EVENT MANAGEMENT
    ====================================================== */

    function refreshFilters() {

        if (checkDateChange()) {

            updateProgress();

        }

        renderActions();

    }


    function initializeControls() {

        getElement("eco-search").addEventListener(

            "input",

            refreshFilters

        );


        getElement("eco-category").addEventListener(

            "change",

            refreshFilters

        );


        getElement("eco-pending-only").addEventListener(

            "change",

            refreshFilters

        );


        getElement("eco-reset").addEventListener(

            "click",

            resetProgress

        );


        /* CHECK DATE WHEN RETURNING TO THE PAGE */

        document.addEventListener(

            "visibilitychange",

            () => {

                if (

                    !document.hidden &&

                    checkDateChange()

                ) {

                    renderWorkspace();

                }

            }

        );
/* CROSS-TAB STORAGE SYNCHRONIZATION */

window.addEventListener("storage", event => {

    if (!state.storageAvailable) {

        return;

    }

    if (event.storageArea !== window.localStorage) {

        return;

    }

    if (

        event.key !== CONFIG.storageKey &&

        event.key !== null

    ) {

        return;

    }


    state.activeDate = getLocalDate();

    loadProgress();

    updateDateLabel();

    renderWorkspace();


    console.info(
        "EcoSteps progress synchronized across browser tabs."
    );

});

        /* AUTOMATIC DAILY DATE CHECK */

        window.setInterval(() => {

            if (checkDateChange()) {

                renderWorkspace();

            }

        }, 30000);

    }


    /* ======================================================
       11. APPLICATION INITIALIZATION
    ====================================================== */

    function initializeEcoSteps() {

        const requiredElements = [

            "eco-loading",

            "eco-tracker-content",

            "eco-date",

            "eco-reset",

            "eco-total",

            "eco-completed",

            "eco-remaining",

            "eco-percentage",

            "eco-progress-label",

            "eco-progress-track",

            "eco-progress-fill",

            "eco-message",

            "eco-search",

            "eco-category",

            "eco-pending-only",

            "eco-result-count",

            "eco-actions-grid",

            "eco-storage-status"

        ];


        const missingElements = requiredElements.filter(

            id => !getElement(id)

        );


        if (missingElements.length > 0) {

            console.error(

                "EcoSteps required HTML elements are missing:",

                missingElements

            );

            return;

        }


        loadActions();

    }


    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initializeEcoSteps,

            { once: true }

        );

    } else {

        initializeEcoSteps();

    }

})();