/* ==================================================
   SUSTAINEXECOM
   SCROLL REVEAL ANIMATIONS
================================================== */

"use strict";


function initializeScrollReveal() {

    const elements = document.querySelectorAll(".reveal");

    if (!elements.length) return;


    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;


    if (
        reduceMotion ||
        !("IntersectionObserver" in window)
    ) {

        elements.forEach(element => {

            element.classList.add("is-visible");

        });

        return;

    }


    const observer = new IntersectionObserver(

        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("is-visible");

                    observer.unobserve(entry.target);

                }

            });

        },

        {
            threshold: 0.08,
            rootMargin: "0px 0px 0px 0px"
        }

    );


    document.documentElement.classList.add("js-reveal");


    elements.forEach(element => {

        observer.observe(element);

        element.addEventListener("focusin", () => {

            element.classList.add("is-visible");

            observer.unobserve(element);

        });

    });

}


document.addEventListener(
    "DOMContentLoaded",
    initializeScrollReveal
);