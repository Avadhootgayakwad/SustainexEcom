## Phase 09 — EcoSteps: Sustainable Lifestyle Tracking Platform

### Overview

EcoSteps is an interactive, client-side sustainability tracking module designed to encourage responsible everyday habits through practical activities, progress visualization and educational lifestyle guidance.

### Implemented Features

- 18 sustainable lifestyle activities across six environmental categories.
- Dynamic JSON-based activity rendering.
- Real-time KPI dashboard and progress visualization.
- Case-insensitive keyword search.
- Category-based filtering and incomplete activity filtering.
- Interactive activity completion tracking.
- Persistent progress using the browser LocalStorage API.
- Local calendar-based daily progress resets.
- Cross-tab progress synchronization.
- Invalid and corrupted storage data handling.
- Responsive neumorphic user interface.
- Keyboard-accessible interactive controls.
- Reduced-motion support.
- Educational lifestyle guides and sustainable habit framework.

### Technical Architecture

The module follows a modular frontend architecture integrating HTML5, CSS3, JavaScript ES6+, JSON, Fetch API, DOM manipulation and the Web Storage API.

Application state is maintained using JavaScript objects and Sets. Activity data is validated before rendering, and progress calculations are updated dynamically through event-driven interactions.

### Data Privacy and Transparency

Activity progress is stored locally within the user's browser. No account, backend database or personal information is required.

Progress percentages represent checklist completion rather than scientifically measured environmental savings.

### Known Limitations

- Progress does not synchronize across different devices.
- Clearing browser storage removes saved progress.
- Concurrent changes across browser tabs may overwrite one another.
- Historical activity analytics are not currently maintained.

### Quality Assurance

Testing includes functional validation, data integrity checks, search and filtering tests, browser storage validation, edge case analysis, responsive layout checks and basic accessibility testing.

### Module Files

- ecosteps.html
- assets/css/ecosteps.css
- assets/js/ecosteps.js
- assets/data/eco-actions.json
- assets/images/ecosteps/

### Technologies

HTML5, CSS3, JavaScript ES6+, JSON, Fetch API, LocalStorage API, CSS Grid, Flexbox, Responsive Web Design, Git and GitHub.


## Phase 10 — EcoLabs: Scientific Research and Material Intelligence Platform

### Overview

EcoLabs is an interactive educational research module designed to explore sustainable materials, environmental technologies, scientific principles and lifecycle considerations.

The module combines structured scientific data, interactive visualization, qualitative material comparison and automated data validation within a responsive Neumorphism interface.

### Implemented Features

- Structured dataset containing 12 research topics across six environmental research domains.
- Dynamic research KPI dashboard.
- Technology maturity and research evidence distribution visualizations.
- Real-time, case-insensitive research search.
- Combined category, maturity and evidence filtering.
- Dynamic research cards generated from JSON data.
- Interactive scientific research details dialogs.
- Scientific principles, potential benefits, limitations and practical applications.
- Six-material comparison engine supporting 30 ordered material combinations.
- Eight qualitative comparison attributes per material.
- Invalid selection and duplicate material handling.
- Python-based research metadata validation.
- Automated CSV audit report generation.
- Responsive desktop, tablet and mobile interface.
- Keyboard navigation and accessible dialog controls.
- Optimized WebP image assets.
- Loading, empty-result and error states.

### Research Domains

1. Sustainable Packaging
2. Biomaterials
3. Renewable Energy
4. Water Technology
5. Circular Manufacturing
6. Carbon Management

### Technical Architecture

The research explorer uses the Fetch API to retrieve structured JSON data. JavaScript validates the dataset, calculates aggregate KPIs, generates distribution visualizations and dynamically renders research cards.

The material comparison engine operates as an independent JavaScript module using structured material profiles and reusable rendering functions.

A separate Python validation script checks research metadata and generates a reproducible CSV audit report.

### Technologies Used

- HTML5
- CSS3
- Neumorphism Design System
- JavaScript ES6+
- Fetch API
- JSON
- DOM Manipulation
- Python
- CSV Reporting
- Git and GitHub

### Quality Assurance

The testing workflow includes:

- JSON schema and metadata validation.
- Research filtering and search testing.
- KPI calculation validation.
- Material combination testing.
- Research dialog and focus management testing.
- Responsive viewport testing.
- Image loading validation.
- Accessibility checks.
- Lighthouse performance assessment.

### Scientific Limitations

EcoLabs provides educational research summaries rather than original experimental findings.

Technology maturity and evidence classifications are indicative and may vary across regions, formulations and applications.

The material comparison engine does not assign unsupported numerical sustainability scores.

Scientific claims require publication-specific verification. Automated metadata validation does not establish scientific accuracy.

### Module Files

- `ecolabs.html`
- `assets/css/ecolabs.css`
- `assets/js/ecolabs.js`
- `assets/data/scientific-studies.json`
- `assets/images/ecolabs/`
- `scripts/validate_ecolabs.py`
- `docs/ecolabs-reference-audit.csv`
- `docs/research-references.md`

### Project Outcome

EcoLabs demonstrates the integration of frontend development, structured data processing, data visualization, research documentation, automated quality assurance and qualitative decision-support systems within a single environmental awareness platform.


## EcoVision — Interactive Environmental Awareness Gallery

### Overview

EcoVision is an interactive environmental education platform designed to improve awareness of environmental challenges, sustainable innovations, biodiversity and responsible environmental practices through visual storytelling.

### Implemented Features

- 18 interactive environmental stories across six categories.
- 19 optimized WebP images, including the hero image.
- Educational associations with 10 United Nations Sustainable Development Goals.
- Real-time, case-insensitive, multi-keyword search.
- Combined category and SDG filtering.
- Alphabetical and category-based sorting.
- Dynamic gallery statistics and result counts.
- Interactive native HTML dialog lightbox.
- Filter-aware previous and next story navigation.
- Keyboard navigation and focus restoration.
- Responsive desktop, tablet and mobile layouts.
- Image attribution and source transparency sections.
- Empty search result recovery and filter reset functionality.

### Technical Architecture

| Component | Technology |
|---|---|
| Page structure | Semantic HTML5 |
| User interface | CSS3 and Neumorphism |
| Gallery engine | Vanilla JavaScript ES6+ |
| Data storage | JSON |
| Image optimization | Python, Pillow and WebP |
| Interactive dialog | Native HTML Dialog API |
| Data validation | Python |
| Version control | Git and GitHub |

### Key Files

- `ecovision.html`
- `assets/css/ecovision.css`
- `assets/js/gallery.js`
- `assets/data/gallery.json`
- `assets/images/ecovision/`
- `scripts/prepare_ecovision_images.py`
- `scripts/validate_ecovision.py`

### Validation Results

- Dataset validation: 19/19 tests passed.
- Gallery records: 18.
- Environmental categories: 6.
- Unique SDGs: 10.
- Optimized WebP images: 19.
- Dataset validation failures: 0.
- Desktop lightbox scrolling correction: completed.

### Limitations and Deployment Requirements

- Environmental photographs are illustrative and do not constitute scientific evidence of specific environmental events.
- SDG associations represent educational relevance rather than measured environmental progress.
- Actual image sources, creators and licenses require verification before public deployment.
- Final Lighthouse and website-wide accessibility audits are scheduled for Phase 16.

## EcoLinks — Environmental Knowledge and Resource Directory

### Overview

EcoLinks is an interactive environmental knowledge platform that connects users with government portals, international organizations, scientific research, open datasets, educational platforms and environmental action initiatives.

### Features

- JSON-driven directory containing 24 environmental resources.
- Six resource categories and two geographic classifications.
- Real-time keyword search and combined filtering.
- Five dynamic sorting modes.
- Six featured environmental resources.
- Automated category and geographic distribution analytics.
- Coverage analysis across 13 Sustainable Development Goals.
- Responsive Neumorphism interface.
- Accessible controls and descriptive analytics meters.
- Dataset validation, error handling and application recovery.
- Secure external link attributes.

### Technical Architecture

- HTML5: Semantic page structure.
- CSS3: Responsive layouts and Neumorphism design.
- JavaScript ES6+: Modular rendering, filtering and analytics engines.
- JSON: Structured environmental resource dataset.
- Python: Automated dataset validation.
- Git: Version control.

### Project Files

| File | Purpose |
|---|---|
| ecolinks.html | Page structure |
| assets/css/ecolinks.css | Styling and responsive layouts |
| assets/js/resources.js | Directory, filtering and analytics engines |
| assets/data/resources.json | Environmental resource dataset |
| scripts/validate_ecolinks.py | Automated dataset validation |
| docs/ecolinks-validation-report.txt | Dataset validation report |
| docs/ecolinks-reference-audit.csv | Environmental resource reference inventory |

### Limitations

- External resource availability may change over time.
- Featured resources represent editorial selections rather than official rankings.
- SDG associations represent educational relevance rather than measured environmental impact.
- External source verification requires periodic review.
- Final Lighthouse and website-wide accessibility audits are pending.