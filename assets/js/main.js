/* ==================================================
   SUSTAINEXECOM
   GLOBAL WEBSITE FUNCTIONALITY
================================================== */

"use strict";


/* ==================================================
   BACK TO TOP BUTTON
================================================== */

function initializeBackToTop() {

    const button = document.createElement("button");

    button.type = "button";

    button.className = "back-to-top";

    button.setAttribute("aria-label", "Back to top");

    button.setAttribute("title", "Back to top");

    button.innerHTML = `

        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
        >

            <path d="M12 19V5"/>

            <path d="m5 12 7-7 7 7"/>

        </svg>

    `;

    document.body.appendChild(button);


    function updateButtonVisibility() {

        button.classList.toggle(
            "is-visible",
            window.scrollY > 400
        );

    }


    window.addEventListener(
        "scroll",
        updateButtonVisibility,
        { passive: true }
    );


    button.addEventListener("click", () => {

        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        window.scrollTo({

            top: 0,

            behavior: reduceMotion ? "instant" : "smooth"

        });

        const main = document.getElementById("main-content");

        if (main) {

            main.focus({ preventScroll: true });

        }

    });


    updateButtonVisibility();

}


/* ==================================================
   INITIALIZE WEBSITE
================================================== */

document.addEventListener("DOMContentLoaded", () => {

    initializeBackToTop();

    console.info("SustainexEcom initialized successfully.");

});