/* ==================================================
   SUSTAINEXECOM
   ECOPROJECTS DATA ENGINE
================================================== */

"use strict";

let allProjects = [];
let activeCategory = "all";
let searchQuery = "";


/* SAFE TEXT RENDERING */

function escapeProjectText(value) {

    const element = document.createElement("span");

    element.textContent = String(value ?? "");

    return element.innerHTML;
}


/* VALIDATE PROJECT IMAGE PATH */

function getProjectImage(path) {

    const pattern =
        /^assets\/images\/projects\/[a-z0-9-]+\.webp$/i;

    return pattern.test(path) ? path : "";
}


/* LOAD PROJECT DATABASE */

async function loadProjects() {

    const grid = document.getElementById("projects-grid");

    try {

        const response = await fetch(
            "assets/data/projects.json"
        );

        if (!response.ok) {

            throw new Error(
                `Unable to load projects: ${response.status}`
            );

        }

        const data = await response.json();

        if (!Array.isArray(data)) {

            throw new Error("Invalid project database.");

        }

        allProjects = data;

        updateProjectMetrics();

        renderProjects();

    } catch (error) {

        console.error(error);

        grid.innerHTML = `
            <div class="project-empty" role="alert">
                <h3>Unable to load projects</h3>
                <p>
                    Please refresh the page or verify
                    the project database.
                </p>
            </div>
        `;

    }

}


/* DYNAMIC KPI ENGINE */

function updateProjectMetrics() {

    const categories = new Set(
        allProjects.map(project => project.category)
    );

    const indicators = allProjects.reduce(
        (total, project) =>
            total + project.indicators.length,
        0
    );

    const sdgs = new Set(
        allProjects.flatMap(project => project.sdgs)
    );

    document.getElementById(
        "total-projects"
    ).textContent = allProjects.length;

    document.getElementById(
        "total-categories"
    ).textContent = categories.size;

    document.getElementById(
        "total-indicators"
    ).textContent = indicators;

    document.getElementById(
        "total-sdgs"
    ).textContent = sdgs.size;

}


/* FILTER PROJECTS */

function getFilteredProjects() {

    return allProjects.filter(project => {

        const matchesCategory =
            activeCategory === "all" ||
            project.category === activeCategory;

        const searchableText = [

            project.title,
            project.categoryLabel,
            project.description,
            project.objective

        ].join(" ").toLowerCase();

        const matchesSearch =
            searchableText.includes(searchQuery);

        return matchesCategory && matchesSearch;

    });

}


/* CREATE PROJECT CARDS */

function createProjectCard(project) {

    const text = escapeProjectText;

    const methods = project.methods.map(method => `
        <li>${text(method)}</li>
    `).join("");

    const indicators = project.indicators.map(indicator => `
        <li>${text(indicator)}</li>
    `).join("");

    const benefits = project.benefits.map(benefit => `
        <li>${text(benefit)}</li>
    `).join("");

    const sdgs = project.sdgs.map(sdg => `
        <span class="project-sdg">
            SDG ${text(sdg)}
        </span>
    `).join("");

    const imagePath = getProjectImage(project.image);

    return `

        <article class="eco-project-card">

            <div class="project-image">

                ${imagePath ? `
                    <img
                        src="${imagePath}"
                        alt="${text(project.imageAlt)}"
                        loading="lazy"
                        decoding="async"
                        width="1000"
                        height="750"
                    >
                ` : ""}

            </div>

            <div class="project-card-content">

                <div class="project-card-meta">

                    <span class="badge">
                        ${text(project.categoryLabel)}
                    </span>

                    <span class="project-status">
                        ${text(project.status)}
                    </span>

                </div>

                <h3>${text(project.title)}</h3>

                <p class="project-description">
                    ${text(project.description)}
                </p>

                <div class="project-objective">

                    <strong>Project Objective</strong>

                    <p>${text(project.objective)}</p>

                </div>

                <div class="project-sdg-group">
                    ${sdgs}
                </div>

                <details class="project-details">

                    <summary>
                        Explore Project Details
                    </summary>

                    <div class="project-details-content">

                        <h4>Proposed Methodology</h4>

                        <ul>${methods}</ul>

                        <h4>Performance Indicators</h4>

                        <ul>${indicators}</ul>

                        <h4>Expected Benefits</h4>

                        <ul>${benefits}</ul>

                    </div>

                </details>

            </div>

        </article>

    `;

}


/* RENDER PROJECTS */

function renderProjects() {

    const grid = document.getElementById("projects-grid");

    const resultCount = document.getElementById(
        "project-result-count"
    );

    const filteredProjects = getFilteredProjects();

    resultCount.textContent =
        `Showing ${filteredProjects.length} of ` +
        `${allProjects.length} projects`;

    if (!filteredProjects.length) {

        grid.innerHTML = `

            <div class="project-empty">

                <h3>No matching projects</h3>

                <p>
                    Try another search or select
                    a different category.
                </p>

            </div>

        `;

        return;

    }

    grid.innerHTML = filteredProjects
        .map(createProjectCard)
        .join("");

}


/* FILTER BUTTONS */

function initializeProjectFilters() {

    const buttons = document.querySelectorAll(
        "[data-project-filter]"
    );

    buttons.forEach(button => {

        button.addEventListener("click", () => {

            activeCategory =
                button.dataset.projectFilter;

            buttons.forEach(item => {

                item.classList.remove("is-active");

                item.setAttribute(
                    "aria-pressed",
                    "false"
                );

            });

            button.classList.add("is-active");

            button.setAttribute(
                "aria-pressed",
                "true"
            );

            renderProjects();

        });

    });

}


/* SEARCH ENGINE */

function initializeProjectSearch() {

    const searchInput = document.getElementById(
        "project-search"
    );

    if (!searchInput) {

        console.warn(
            "EcoProjects: Search input not found."
        );

        return;

    }

    searchInput.addEventListener("input", event => {

        searchQuery = event.target.value
            .trim()
            .toLowerCase();

        renderProjects();

    });

}


/* INITIALIZATION */

document.addEventListener("DOMContentLoaded", () => {

    const requiredElements = [
        "projects-grid",
        "project-result-count",
        "total-projects",
        "total-categories",
        "total-indicators",
        "total-sdgs"
    ];

    const missingElements = requiredElements.filter(
        id => !document.getElementById(id)
    );

    if (missingElements.length > 0) {

        console.error(
            "EcoProjects missing HTML elements:",
            missingElements
        );

        return;

    }

    initializeProjectFilters();

    initializeProjectSearch();

    loadProjects();

    console.info(
        "SustainexEcom EcoProjects engine initialized."
    );

});