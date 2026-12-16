// Home page dashboard: statistics, heritage chart, and pedigree preview.

import { getCountryName } from "./data.js";
import { buildHeritageBreakdown } from "./heritage-data.js";
import { formatBirthDate, fullName } from "./format.js";
import { loadPeople } from "./storage.js";

// One green shade per country, darkest first.
const DONUT_COLORS = ["#14532d", "#2e7d32", "#4f9d3a", "#7cb342", "#a5c96a", "#cfe3a8"];

const GENERATION_LENGTH = 30;

export function initDashboard() {
    const peopleCount = document.querySelector("#totalPeople");

    if (!peopleCount) {
        return;
    }

    const people = loadPeople();

    peopleCount.textContent = people.length;
    document.querySelector("#totalGenerations").textContent = estimateGenerations(people);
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

// People records are a flat list, so generations are estimated by grouping the recorded birth years into 30 year bands starting at the earliest year.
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

// Most recently added person on the left, and 3 generation pedigree from the stored father/mother links on the right.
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
    // Prefer a person with recorded parents so the preview shows ancestors.
    const withAncestors = people.filter(function (person) {
        return person.fatherId || person.motherId;
    });
    const chartRoot = withAncestors.length > 0 ? withAncestors[withAncestors.length - 1] : root;
    const byId = new Map(
        people.map(function (person) {
            return [person.id, person];
        })
    );
    const lookup = function (id) {
        return id ? byId.get(id) : undefined;
    };

    const layout = document.createElement("div");
    layout.className = "preview-layout";

    layout.append(createLatestPanel(root, lookup), createMiniPedigree(chartRoot, lookup));
    container.appendChild(layout);
}

function createLatestPanel(person, lookup) {
    const panel = document.createElement("div");
    panel.className = "preview-latest";

    const caption = document.createElement("p");
    caption.className = "meta-text";
    caption.textContent = "Most recently added";
    panel.appendChild(caption);

    const card = document.createElement("div");
    card.className = "tree-person current";

    const name = document.createElement("span");
    name.className = "person-name";
    name.textContent = fullName(person);

    const meta = document.createElement("span");
    meta.className = "person-meta";
    meta.textContent = describePerson(person);

    card.append(name, meta);
    panel.appendChild(card);

    const spouses = (person.spouseIds || [])
        .map(function (id) {
            return lookup(id);
        })
        .filter(Boolean);

    if (spouses.length === 0) {
        const line = document.createElement("p");
        line.className = "spouse-line meta-text";
        line.textContent = "No spouse recorded";
        panel.appendChild(line);
    } else {
        spouses.forEach(function (spouse) {
            const line = document.createElement("p");
            line.className = "spouse-line meta-text";
            line.textContent = `Spouse: ${fullName(spouse)}`;
            panel.appendChild(line);
        });
    }

    return panel;
}

function createMiniPedigree(root, lookup) {
    const wrapper = document.createElement("div");
    wrapper.className = "preview-chart";

    const caption = document.createElement("p");
    caption.className = "meta-text";
    caption.textContent = `Ancestors of ${fullName(root)}`;
    wrapper.appendChild(caption);

    const chart = document.createElement("div");
    chart.className = "mini-pedigree";

    const father = lookup(root.fatherId);
    const mother = lookup(root.motherId);

    const personColumn = createMiniColumn("Person");
    personColumn.appendChild(createMiniPerson(root, "Selected person"));

    const parentColumn = createMiniColumn("Parents");
    parentColumn.append(
        createMiniPerson(father, "Father"),
        createMiniPerson(mother, "Mother")
    );

    const grandparentColumn = createMiniColumn("Grandparents");
    grandparentColumn.append(
        createMiniPerson(father ? lookup(father.fatherId) : undefined, "Paternal grandfather"),
        createMiniPerson(father ? lookup(father.motherId) : undefined, "Paternal grandmother"),
        createMiniPerson(mother ? lookup(mother.fatherId) : undefined, "Maternal grandfather"),
        createMiniPerson(mother ? lookup(mother.motherId) : undefined, "Maternal grandmother")
    );

    chart.append(personColumn, parentColumn, grandparentColumn);
    wrapper.appendChild(chart);

    return wrapper;
}

function createMiniColumn(headingText) {
    const column = document.createElement("div");
    column.className = "mini-col";

    const heading = document.createElement("p");
    heading.className = "mini-heading";
    heading.textContent = headingText;

    column.appendChild(heading);

    return column;
}

function createMiniPerson(person, role) {
    if (!person) {
        const missing = document.createElement("div");
        missing.className = "mini-person is-missing";

        const roleLabel = document.createElement("span");
        roleLabel.className = "person-meta mini-role";
        roleLabel.textContent = role;

        const name = document.createElement("span");
        name.className = "person-name";
        name.textContent = "Not recorded";

        missing.append(roleLabel, name);
        return missing;
    }

    const link = document.createElement("a");
    link.className = "mini-person";
    link.href = `person-details.html?id=${encodeURIComponent(person.id)}`;

    const roleLabel = document.createElement("span");
    roleLabel.className = "person-meta mini-role";
    roleLabel.textContent = role;

    const name = document.createElement("span");
    name.className = "person-name";
    name.textContent = fullName(person);

    const meta = document.createElement("span");
    meta.className = "person-meta";
    meta.textContent = describePerson(person);

    link.append(roleLabel, name, meta);
    return link;
}

function describePerson(person) {
    const parts = [];
    const birthDate = formatBirthDate(person);

    if (birthDate !== "Unknown") {
        parts.push(`b. ${birthDate}`);
    }

    const country = getCountryName(person.birthCountry);

    if (country !== "Unknown") {
        parts.push(country);
    }

    return parts.length > 0 ? parts.join(" · ") : "No details recorded";
}
