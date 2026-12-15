// Home page dashboard: statistics, heritage chart, and pedigree preview.
// All values come from the people stored by the app.

import { getCountryName } from "./data.js";
import { buildHeritageBreakdown } from "./heritage-data.js";
import { loadPeople } from "./storage.js";

// Chart colors are intentionally kept from the previous dashboard design.
// They are separate from the site palette on purpose.
const DONUT_COLORS = ["#628e28", "#2F6F4F", "#8BAA5A", "#BFCC94"];

const GENERATION_LENGTH = 30;

export function initDashboard() {
    const peopleCount = document.querySelector("#totalPeople");

    if (!peopleCount) {
        return;
    }

    const people = loadPeople();

    peopleCount.textContent = people.length;
    document.querySelector("#totalGenerations").textContent = estimateGenerations(people);
    // The Record page keeps a single family group record, so the group count
    // depends on whether that record has people to draw from.
    document.querySelector("#totalGroups").textContent = people.length > 0 ? 1 : 0;
    document.querySelector("#totalCountries").textContent = countCountries(people);

    renderHeritageChart(people);
    renderPedigreePreview(people);
}

function countCountries(people) {
    const countries = new Set();

    people.forEach(function (person) {
        if (person.birthCountry) {
            const name = getCountryName(person.birthCountry);

            if (name !== "Unknown") {
                countries.add(name);
            }
        }
    });

    return countries.size;
}

// People records are a flat list, so generations are estimated by grouping the
// recorded birth years into 30-year bands starting at the earliest year.
function estimateGenerations(people) {
    const years = people
        .map(function (person) {
            return Number(person.birthYear);
        })
        .filter(function (year) {
            return Number.isFinite(year) && year > 0;
        });

    if (years.length === 0) {
        return people.length > 0 ? 1 : 0;
    }

    const earliest = Math.min.apply(null, years);

    return years.reduce(function (max, year) {
        return Math.max(max, Math.floor((year - earliest) / GENERATION_LENGTH) + 1);
    }, 1);
}

function renderHeritageChart(people) {
    const chart = document.querySelector("#donutChart");
    const legend = document.querySelector("#heritageLegend");

    if (!chart || !legend) {
        return;
    }

    const entries = buildHeritageBreakdown(people).entries;

    legend.innerHTML = "";
    chart.classList.toggle("is-empty", entries.length === 0);

    if (entries.length === 0) {
        chart.removeAttribute("style");
        chart.setAttribute("aria-label", "Heritage estimate: no birth countries recorded yet");

        const item = document.createElement("li");
        item.className = "legend-empty";
        item.textContent = "No birth countries recorded yet. Add a person on the People page to build the chart.";
        legend.appendChild(item);
        return;
    }

    let accumulated = 0;
    const gradientStops = [];

    entries.forEach(function (entry, index) {
        const color = DONUT_COLORS[index % DONUT_COLORS.length];
        const start = accumulated;
        accumulated += entry.percentage;
        gradientStops.push(`${color} ${start}% ${accumulated}%`);

        const item = document.createElement("li");
        item.className = "legend-item";

        const swatch = document.createElement("span");
        swatch.className = "legend-swatch";
        swatch.setAttribute("aria-hidden", "true");
        swatch.style.backgroundColor = color;

        const label = document.createElement("span");
        label.textContent = `${entry.country} - ${entry.percentage}%`;

        item.append(swatch, label);
        legend.appendChild(item);
    });

    if (accumulated < 100) {
        gradientStops.push(
            `${DONUT_COLORS[(entries.length - 1) % DONUT_COLORS.length]} ${accumulated}% 100%`
        );
    }

    chart.style.background = `conic-gradient(${gradientStops.join(", ")})`;
    chart.setAttribute(
        "aria-label",
        `Heritage estimate: ${entries
            .map(function (entry) {
                return `${entry.country} ${entry.percentage}%`;
            })
            .join(", ")}`
    );
}

// Shows the most recently added person and any recorded spouse, using the real
// people stored in the app.
function renderPedigreePreview(people) {
    const container = document.querySelector("#pedigreePreview");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (people.length === 0) {
        const empty = document.createElement("p");
        empty.className = "tree-empty";
        empty.textContent = "No people in your tree yet. ";

        const link = document.createElement("a");
        link.href = "people.html";
        link.textContent = "Add a person";

        empty.append(link, " to see a pedigree preview.");
        container.appendChild(empty);
        return;
    }

    const root = people[people.length - 1];
    const spouses = (root.spouseIds || [])
        .map(function (id) {
            return people.find(function (person) {
                return person.id === id;
            });
        })
        .filter(Boolean);

    const caption = document.createElement("p");
    caption.className = "meta-text";
    caption.textContent = "Most recently added person";
    container.appendChild(caption);

    container.appendChild(createTreeLevel([root], true));

    if (spouses.length > 0) {
        container.appendChild(createTreeLevel(spouses, false));
    }
}

function createTreeLevel(people, isRoot) {
    const level = document.createElement("div");
    level.className = "tree-level";

    people.forEach(function (person) {
        const node = document.createElement("div");
        node.className = isRoot ? "tree-person current" : "tree-person";

        const name = document.createElement("span");
        name.className = "person-name";
        name.textContent = `${person.firstName} ${person.lastName}`;

        const meta = document.createElement("span");
        meta.className = "person-meta";
        meta.textContent = isRoot ? describePerson(person) : describeSpouse(person);

        node.append(name, meta);
        level.appendChild(node);
    });

    return level;
}

function describeSpouse(person) {
    const details = describePerson(person);

    return details === "No details recorded" ? "Spouse" : `Spouse · ${details}`;
}

function describePerson(person) {
    const parts = [];
    const country = getCountryName(person.birthCountry);

    if (person.birthYear) {
        parts.push(`b. ${person.birthYear}`);
    }

    if (country !== "Unknown") {
        parts.push(country);
    }

    return parts.length > 0 ? parts.join(" · ") : "No details recorded";
}
