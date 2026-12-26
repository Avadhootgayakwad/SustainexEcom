/* ==================================================
   SUSTAINEXECOM
   ENVIRONMENTAL IMPACT ANALYTICS ENGINE
================================================== */

"use strict";

let impactData = null;
let activeMetric = "plastic";
let activePeriod = 11;

const impactCharts = {};

const impactColors = {
    primary: "#245c45",
    secondary: "#52796f",
    accent: "#a8c69f",
    blue: "#527d9b",
    gold: "#c5a45d",
    muted: "#52665b",
    surface: "#e4ebe3",
    grid: "rgba(82, 102, 91, 0.15)"
};


/* ==================================================
   DATA LOADING
================================================== */

async function loadImpactData() {

    try {

        if (typeof Chart === "undefined") {
            throw new Error("Chart.js library is unavailable.");
        }

        const response = await fetch(
            "assets/data/environmental-impact.json"
        );

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        validateImpactData(data);

        impactData = data;

        activePeriod = impactData.months.length - 1;

        initializeChartDefaults();

        initializeDashboardControls();

        renderImpactDashboard();

        document.getElementById(
            "impact-loading"
        ).hidden = true;

        document.getElementById(
            "impact-content"
        ).hidden = false;

        // Resize charts after their container becomes visible.
        Object.values(impactCharts).forEach(chart => {
            chart.resize();
        });

        console.info(
            "SustainexEcom analytics dashboard initialized."
        );

    } catch (error) {

        console.error("Dashboard error:", error);

        document.getElementById(
            "impact-loading"
        ).textContent =
            "Unable to load the environmental dashboard. " +
            "Please verify Chart.js and the JSON dataset.";

    }

}


/* ==================================================
   DATA VALIDATION
================================================== */

function validateImpactData(data) {

    if (
        !Array.isArray(data.months) ||
        !Array.isArray(data.metrics) ||
        !Array.isArray(data.wasteComposition) ||
        data.months.length === 0 ||
        data.metrics.length === 0
    ) {
        throw new Error("Invalid environmental dataset.");
    }

    const ids = new Set();

    data.metrics.forEach(metric => {

        if (
            !metric.id ||
            ids.has(metric.id) ||
            !["lower", "higher"].includes(metric.direction) ||
            !Number.isFinite(metric.baseline) ||
            !Number.isFinite(metric.target) ||
            metric.baseline <= 0 ||
            metric.baseline === metric.target ||
            !Array.isArray(metric.values) ||
            metric.values.length !== data.months.length ||
            metric.values.some(value =>
                !Number.isFinite(value) || value < 0
            )
        ) {
            throw new Error(
                `Invalid metric: ${metric.label}`
            );
        }

        if (
            metric.direction === "lower" &&
            metric.target >= metric.baseline
        ) {
            throw new Error("Invalid reduction target.");
        }

        if (
            metric.direction === "higher" &&
            metric.target <= metric.baseline
        ) {
            throw new Error("Invalid improvement target.");
        }

        ids.add(metric.id);

    });

    const wasteTotal = data.wasteComposition.reduce(
        (sum, item) => {

            if (
                !Number.isFinite(item.value) ||
                item.value < 0
            ) {
                throw new Error("Invalid waste composition.");
            }

            return sum + item.value;

        },
        0
    );

    if (Math.abs(wasteTotal - 100) > 0.001) {
        throw new Error("Waste composition must total 100%.");
    }

}


/* ==================================================
   ANALYTICAL CALCULATIONS
================================================== */

function calculateImprovement(metric, current) {

    if (metric.direction === "lower") {

        return (
            (metric.baseline - current) /
            metric.baseline
        ) * 100;

    }

    return (
        (current - metric.baseline) /
        metric.baseline
    ) * 100;

}


function calculateTargetProgress(metric, current) {

    const requiredChange =
        metric.target - metric.baseline;

    const achievedChange =
        current - metric.baseline;

    return (
        achievedChange / requiredChange
    ) * 100;

}


function formatImpactValue(value, unit) {

    const formatted = new Intl.NumberFormat(
        "en-IN",
        {
            maximumFractionDigits: 1
        }
    ).format(value);

    return unit === "%"
        ? `${formatted}%`
        : `${formatted} ${unit}`;

}


function getActiveMetric() {

    return impactData.metrics.find(
        metric => metric.id === activeMetric
    );

}


/* ==================================================
   DASHBOARD CONTROLS
================================================== */

function initializeDashboardControls() {

    const metricSelect = document.getElementById(
        "impact-metric-select"
    );

    const periodSelect = document.getElementById(
        "impact-period-select"
    );

    metricSelect.replaceChildren();
    periodSelect.replaceChildren();

    impactData.metrics.forEach(metric => {

        const option = document.createElement("option");

        option.value = metric.id;
        option.textContent = metric.label;

        metricSelect.appendChild(option);

    });

    impactData.months.forEach((month, index) => {

        const option = document.createElement("option");

        option.value = index;
        option.textContent = month;

        periodSelect.appendChild(option);

    });

    activeMetric = impactData.metrics[0].id;

    metricSelect.value = activeMetric;
    periodSelect.value = activePeriod;

    metricSelect.addEventListener("change", event => {

        activeMetric = event.target.value;

        renderImpactDashboard();

    });

    periodSelect.addEventListener("change", event => {

        activePeriod = Number(event.target.value);

        renderImpactDashboard();

    });

    document.getElementById(
        "impact-download"
    ).addEventListener(
        "click",
        downloadImpactCSV
    );

}


/* ==================================================
   DYNAMIC KPI ENGINE
================================================== */

function updateImpactKPIs() {

    const metric = getActiveMetric();

    const current = metric.values[activePeriod];

    const improvement = calculateImprovement(
        metric,
        current
    );

    const progress = calculateTargetProgress(
        metric,
        current
    );

    document.getElementById(
        "impact-baseline"
    ).textContent = formatImpactValue(
        metric.baseline,
        metric.unit
    );

    document.getElementById(
        "impact-current"
    ).textContent = formatImpactValue(
        current,
        metric.unit
    );

    document.getElementById(
        "impact-improvement"
    ).textContent = `${improvement.toFixed(1)}%`;

    document.getElementById(
        "impact-target-progress"
    ).textContent = `${progress.toFixed(1)}%`;

    document.getElementById(
        "impact-target-value"
    ).textContent = formatImpactValue(
        metric.target,
        metric.unit
    );

    document.getElementById(
        "impact-current-period"
    ).textContent =
        `${impactData.months[activePeriod]} ` +
        `${impactData.metadata.year}`;

    document.getElementById(
        "impact-progress-bar"
    ).style.width =
        `${Math.max(0, Math.min(progress, 100))}%`;

    document.getElementById(
        "impact-progress-track"
    ).setAttribute(
        "aria-valuenow",
        Math.max(0, Math.min(progress, 100))
    );

    const insight = document.getElementById(
        "impact-insight"
    );

    const status = progress >= 100
        ? "The simulated target has been achieved."
        : progress < 0
            ? "Performance has moved away from the target."
            : "Further improvement is needed to reach the target.";

    insight.textContent =
        `${metric.label} shows a relative improvement of ` +
        `${improvement.toFixed(1)}% compared with the baseline. ` +
        `${progress.toFixed(1)}% of the planned change ` +
        `has been achieved. ${status}`;

}


/* ==================================================
   CHART CONFIGURATION
================================================== */

function initializeChartDefaults() {

    Chart.defaults.font.family =
        "Inter, system-ui, sans-serif";

    Chart.defaults.font.size = 12;

    Chart.defaults.color = impactColors.muted;

    Chart.defaults.responsive = true;

    Chart.defaults.maintainAspectRatio = false;

    // Disable animations to reduce rendering overhead.
    Chart.defaults.animation = false;

}


function replaceImpactChart(key, canvasId, config) {

    if (impactCharts[key]) {
        impactCharts[key].destroy();
    }

    const canvas = document.getElementById(canvasId);

    impactCharts[key] = new Chart(canvas, config);

}


function getCartesianOptions(unit) {

    return {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                position: "bottom"
            },
            tooltip: {
                padding: 12
            }
        },

        scales: {
            x: {
                grid: {
                    display: false
                }
            },
            y: {
                beginAtZero: true,
                grid: {
                    color: impactColors.grid
                },
                title: {
                    display: true,
                    text: unit
                }
            }
        }
    };

}


/* ==================================================
   CHART 01 — MONTHLY PERFORMANCE TREND
================================================== */

function renderTrendChart() {

    const metric = getActiveMetric();

    const labels = impactData.months.slice(
        0,
        activePeriod + 1
    );

    const values = metric.values.slice(
        0,
        activePeriod + 1
    );

    replaceImpactChart(
        "trend",
        "impact-trend-chart",
        {
            type: "line",

            data: {
                labels,

                datasets: [
                    {
                        label: metric.label,
                        data: values,
                        borderColor: impactColors.primary,
                        backgroundColor: "rgba(36, 92, 69, 0.12)",
                        borderWidth: 3,
                        pointRadius: 4,
                        pointHoverRadius: 7,
                        tension: 0.35,
                        fill: true
                    },
                    {
                        label: "Target",
                        data: labels.map(() => metric.target),
                        borderColor: impactColors.gold,
                        borderDash: [6, 6],
                        borderWidth: 2,
                        pointRadius: 0
                    }
                ]
            },

            options: getCartesianOptions(metric.unit)
        }
    );

}


/* ==================================================
   CHART 02 — BASELINE VS CURRENT VS TARGET
================================================== */

function renderComparisonChart() {

    const metric = getActiveMetric();

    replaceImpactChart(
        "comparison",
        "impact-comparison-chart",
        {
            type: "bar",

            data: {
                labels: [
                    "Baseline",
                    "Current",
                    "Target"
                ],

                datasets: [
                    {
                        label: metric.label,

                        data: [
                            metric.baseline,
                            metric.values[activePeriod],
                            metric.target
                        ],

                        backgroundColor: [
                            impactColors.secondary,
                            impactColors.primary,
                            impactColors.accent
                        ],

                        borderRadius: 10,

                        maxBarThickness: 70
                    }
                ]
            },

            options: getCartesianOptions(metric.unit)
        }
    );

}


/* ==================================================
   CHART 03 — WASTE COMPOSITION
================================================== */

function renderWasteChart() {

    replaceImpactChart(
        "waste",
        "impact-waste-chart",
        {
            type: "doughnut",

            data: {
                labels: impactData.wasteComposition.map(
                    item => item.label
                ),

                datasets: [
                    {
                        data: impactData.wasteComposition.map(
                            item => item.value
                        ),

                        backgroundColor: [
                            "#245c45",
                            "#52796f",
                            "#a8c69f",
                            "#527d9b",
                            "#c5a45d",
                            "#87958b"
                        ],

                        borderColor: impactColors.surface,

                        borderWidth: 4,

                        hoverOffset: 8
                    }
                ]
            },

            options: {
    animation: false,
    cutout: "68%",

    plugins: {
                    legend: {
                        position: "bottom"
                    },

                    tooltip: {
                        callbacks: {
                            label(context) {

                                return `${context.label}: ` +
                                    `${context.parsed}%`;

                            }
                        }
                    }
                }
            }
        }
    );

}


/* ==================================================
   CHART 04 — TARGET ACHIEVEMENT
================================================== */

function renderTargetChart() {

    const labels = impactData.metrics.map(
        metric => metric.label
    );

    const progress = impactData.metrics.map(
        metric => Number(
            calculateTargetProgress(
                metric,
                metric.values[activePeriod]
            ).toFixed(1)
        )
    );

    replaceImpactChart(
        "targets",
        "impact-target-chart",
        {
            type: "bar",

            data: {
                labels,

                datasets: [
                    {
                        label: "Target achievement (%)",

                        data: progress,

                        backgroundColor: progress.map(
                            value => value >= 100
                                ? impactColors.primary
                                : value < 0
                                    ? "#a83232"
                                    : impactColors.secondary
                        ),

                        borderRadius: 8,

                        maxBarThickness: 28
                    }
                ]
            },

            options: {
                indexAxis: "y",

                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {
                    x: {
                        suggestedMin: 0,
                        suggestedMax: 100,

                        grid: {
                            color: impactColors.grid
                        },

                        ticks: {
                            callback: value => `${value}%`
                        }
                    },

                    y: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        }
    );

}


/* ==================================================
   ACCESSIBLE DATA TABLE
================================================== */

function renderImpactTable() {

    const tbody = document.getElementById(
        "impact-table-body"
    );

    tbody.replaceChildren();

    impactData.metrics.forEach(metric => {

        const current = metric.values[activePeriod];

        const improvement = calculateImprovement(
            metric,
            current
        );

        const progress = calculateTargetProgress(
            metric,
            current
        );

        const row = document.createElement("tr");

        const values = [
            metric.label,
            formatImpactValue(metric.baseline, metric.unit),
            formatImpactValue(current, metric.unit),
            formatImpactValue(metric.target, metric.unit),
            `${improvement.toFixed(1)}%`,
            `${progress.toFixed(1)}%`
        ];

        values.forEach((value, index) => {

            const cell = document.createElement(
                index === 0 ? "th" : "td"
            );

            if (index === 0) {
                cell.scope = "row";
            }

            cell.textContent = value;

            row.appendChild(cell);

        });

        tbody.appendChild(row);

    });

}


/* ==================================================
   CSV EXPORT ENGINE
================================================== */

function escapeCSV(value) {

    let text = String(value ?? "");

    // Prevent spreadsheet formula interpretation.
    if (/^[=+@-]/.test(text) && typeof value !== "number") {
        text = "'" + text;
    }

    return `"${text.replace(/"/g, '""')}"`;

}


function downloadImpactCSV() {

    const rows = [
        [
            "Data Type",
            "Year",
            "Month",
            "Metric",
            "Unit",
            "Baseline",
            "Current",
            "Target",
            "Relative Improvement Percent",
            "Target Achievement Percent"
        ]
    ];

    impactData.metrics.forEach(metric => {

        metric.values.forEach((value, index) => {

            rows.push([
                "Simulated",
                impactData.metadata.year,
                impactData.months[index],
                metric.label,
                metric.unit,
                metric.baseline,
                value,
                metric.target,
                Number(
                    calculateImprovement(
                        metric,
                        value
                    ).toFixed(2)
                ),
                Number(
                    calculateTargetProgress(
                        metric,
                        value
                    ).toFixed(2)
                )
            ]);

        });

    });

    const csv = rows.map(
        row => row.map(escapeCSV).join(",")
    ).join("\r\n");

    const blob = new Blob(
        ["\uFEFF", csv],
        {
            type: "text/csv;charset=utf-8;"
        }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
        "SustainexEcom_Environmental_Impact_Simulated.csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);

}


/* ==================================================
   DASHBOARD RENDER ENGINE
================================================== */

function renderImpactDashboard() {

    updateImpactKPIs();

    renderTrendChart();

    renderComparisonChart();

    if (!impactCharts.waste) {
        renderWasteChart();
    }

    renderTargetChart();

    renderImpactTable();

}


/* ==================================================
   INITIALIZATION
================================================== */

document.addEventListener("DOMContentLoaded", () => {

    if (document.getElementById("impact-dashboard")) {

        loadImpactData();

    }

});