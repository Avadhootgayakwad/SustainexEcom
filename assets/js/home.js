/* ==================================================
   SUSTAINEXECOM
   HOME PAGE INTERACTIONS
================================================== */

"use strict";

const pollutantData = {

    air: {
        title: "Air Pollutants",
        pollutants: "PM2.5, PM10, nitrogen dioxide, sulphur dioxide and ground-level ozone.",
        sources: "Vehicle emissions, industries, fossil fuel combustion and open waste burning.",
        effects: "Reduced air quality, respiratory health impacts and ecosystem damage.",
        solutions: "Use public transport where practical, conserve energy and avoid burning waste."
    },

    water: {
        title: "Water Pollutants",
        pollutants: "Excess nutrients, pathogens, microplastics, heavy metals and chemical contaminants.",
        sources: "Untreated sewage, industrial discharge, agricultural runoff and plastic waste.",
        effects: "Water contamination, aquatic ecosystem damage and biodiversity loss.",
        solutions: "Reduce waste, conserve water and dispose of household chemicals responsibly."
    },

    soil: {
        title: "Soil Pollutants",
        pollutants: "Heavy metals, persistent chemicals, excess pesticides and plastic residues.",
        sources: "Improper waste disposal, industrial contamination and agricultural activities.",
        effects: "Reduced soil quality, ecosystem damage and contamination of food chains.",
        solutions: "Compost suitable organic waste, segregate rubbish and support responsible farming."
    },

    noise: {
        title: "Noise Pollution",
        pollutants: "Excessive and unwanted environmental sound.",
        sources: "Road traffic, construction, industrial machinery and loudspeakers.",
        effects: "Sleep disturbance, stress, hearing damage and wildlife disruption.",
        solutions: "Avoid unnecessary honking, maintain reasonable sound levels and support quieter urban spaces."
    },

    plastic: {
        title: "Plastic Pollution",
        pollutants: "Plastic packaging, discarded plastic products and microplastics.",
        sources: "Single-use products, littering and inadequate waste management.",
        effects: "Wildlife harm, ecosystem contamination and persistent environmental waste.",
        solutions: "Avoid unnecessary single-use products, reuse durable items and follow local recycling rules."
    },

    electronic: {
        title: "Electronic Waste",
        pollutants: "Discarded electronics containing metals, plastics and potentially hazardous components.",
        sources: "Old phones, computers, batteries and household electronic devices.",
        effects: "Resource loss and environmental contamination when improperly processed.",
        solutions: "Repair usable electronics and use authorized electronic waste collection services."
    }

};


function initializePollutantExplorer() {

    const buttons = document.querySelectorAll(
        "[data-pollutant]"
    );

    const title = document.getElementById(
        "pollutant-title"
    );

    const pollutants = document.getElementById(
        "pollutant-types"
    );

    const sources = document.getElementById(
        "pollutant-sources"
    );

    const effects = document.getElementById(
        "pollutant-effects"
    );

    const solutions = document.getElementById(
        "pollutant-solutions"
    );

    if (
        !buttons.length ||
        !title ||
        !pollutants ||
        !sources ||
        !effects ||
        !solutions
    ) return;


    buttons.forEach(button => {

        button.addEventListener("click", () => {

            const category = button.dataset.pollutant;

            const data = pollutantData[category];

            if (!data) return;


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


            title.textContent = data.title;

            pollutants.textContent = data.pollutants;

            sources.textContent = data.sources;

            effects.textContent = data.effects;

            solutions.textContent = data.solutions;

        });

    });

}


document.addEventListener("DOMContentLoaded", () => {

    initializePollutantExplorer();

    console.info(
        "SustainexEcom home interactions initialized."
    );

});