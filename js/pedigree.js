// Pedigree page: a 4 generation chart built from the stored father/mother links, with a search box to choose the starting person (position 1).

import { getCountryName } from "./data.js";
import { formatBirthDate, formatPlace, fullName } from "./format.js";
import { loadPeople, sortPeople } from "./storage.js";

const MAX_RESULTS = 8;

export function initPedigree() {
    const chart = document.querySelector("#pedigreeChart");

    if (!chart) {
        return;
    }

    const searchInput = document.querySelector("#person-search");
    const results = document.querySelector("#search-results");
    const status = document.querySelector("#pedigree-status");
    const dateElement = document.querySelector("#todaysDate");
    const printButton = document.querySelector("#print-chart");

    const people = loadPeople();
    const byId = new Map(
        people.map(function (person) {
            return [person.id, person];
        })
    );

    if (dateElement) {
        dateElement.textContent = `Printed: ${new Date().toLocaleDateString()}`;
    }

    if (printButton) {
        printButton.addEventListener("click", function () {
            window.print();
        });
    }

    if (people.length === 0) {
        renderEmptyChart(chart);
        setStatus(status, "Add people on the People page to build a pedigree chart.");

        if (searchInput) {
            searchInput.disabled = true;
        }

        return;
    }

    const requestedId = new URLSearchParams(window.location.search).get("person");
    const requestedPerson = requestedId ? byId.get(requestedId) : undefined;

    // Default to the most recent person who has parents recorded, so the chart opens with ancestors visible whenever the tree has any.
    const withAncestors = people.filter(function (person) {
        return person.fatherId || person.motherId;
    });

    const initialPerson =
        requestedPerson ||
        withAncestors[withAncestors.length - 1] ||
        people[people.length - 1];

    selectPerson(initialPerson);

    if (searchInput && results) {
        searchInput.addEventListener("input", function () {
            renderSearchResults(searchInput.value);
        });
    }

    function selectPerson(person) {
        renderChart(chart, person, byId);

        if (status) {
            setStatus(status, `Chart centered on ${fullName(person)}.`);
        }

        if (searchInput) {
            searchInput.value = fullName(person);
        }

        if (results) {
            results.innerHTML = "";
        }

        const url = new URL(window.location.href);

        if (url.searchParams.get("person") !== person.id) {
            url.searchParams.set("person", person.id);
            window.history.replaceState({}, "", url);
        }
    }

    function renderSearchResults(query) {
        const cleanedQuery = query.trim().toLowerCase();

        results.innerHTML = "";

        if (!cleanedQuery) {
            return;
        }

        const matches = people
            .filter(function (person) {
                return matchesQuery(person, cleanedQuery);
            })
            .slice()
            .sort(sortPeople)
            .slice(0, MAX_RESULTS);

        if (matches.length === 0) {
            setStatus(status, "No people match that search.");
            return;
        }

        matches.forEach(function (person) {
            const button = createSearchResult(person);

            button.addEventListener("click", function () {
                selectPerson(person);
                searchInput.focus();
            });

            results.appendChild(button);
        });
    }
}

function matchesQuery(person, query) {
    const country = getCountryName(person.birthCountry).toLowerCase();

    return (
        (person.firstName || "").toLowerCase().includes(query) ||
        (person.lastName || "").toLowerCase().includes(query) ||
        String(person.birthYear || "").includes(query) ||
        country.includes(query)
    );
}

function createSearchResult(person) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "search-result";

    const birthYear = person.birthYear || "year unknown";
    const country = getCountryName(person.birthCountry);
    const countryPart = country === "Unknown" ? "" : ` · ${country}`;

    button.textContent = `${person.lastName}, ${person.firstName} — b. ${birthYear}${countryPart}`;

    return button;
}

// Position n is the father (even) or mother (odd) of position floor(n / 2).
function buildSlots(root, byId) {
    const slots = new Map();

    slots.set(1, root);

    for (let position = 2; position <= 15; position++) {
        const child = slots.get(Math.floor(position / 2));

        if (!child) {
            slots.set(position, undefined);
            continue;
        }

        const parentId = position % 2 === 0 ? child.fatherId : child.motherId;
        slots.set(position, parentId ? byId.get(parentId) : undefined);
    }

    return slots;
}

function renderChart(chart, root, byId) {
    const slots = buildSlots(root, byId);

    chart.innerHTML = "";

    for (let position = 1; position <= 15; position++) {
        chart.appendChild(createBox(position, slots.get(position), byId));
    }
}

function renderEmptyChart(chart) {
    chart.classList.add("pedigree-chart-empty");
    chart.textContent = "No people in your tree yet. Add a person to see their pedigree chart.";
}

function createBox(position, person, byId) {
    const box = document.createElement("article");
    box.className = `pedigree-box pos-${position}`;

    const number = document.createElement("span");
    number.className = "pedigree-number";
    number.textContent = String(position);

    const role = document.createElement("span");
    role.className = "pedigree-role";
    role.textContent = roleLabel(position);

    box.append(number, role);

    if (!person) {
        box.classList.add("is-missing");

        const name = document.createElement("span");
        name.className = "pedigree-name";
        name.textContent = "Not recorded";

        box.appendChild(name);
        return box;
    }

    const name = document.createElement("a");
    name.className = "pedigree-name";
    name.href = `person-details.html?id=${encodeURIComponent(person.id)}`;
    name.textContent = fullName(person);

    const birth = document.createElement("span");
    birth.className = "pedigree-meta";
    birth.textContent = describeBirth(person);

    box.append(name, birth);

    if (position === 1) {
        const spouse = (person.spouseIds || [])
            .map(function (id) {
                return byId.get(id);
            })
            .filter(Boolean)[0];

        const spouseLine = document.createElement("span");
        spouseLine.className = "pedigree-meta";
        spouseLine.textContent = spouse ? `Spouse: ${fullName(spouse)}` : "No spouse recorded";
        box.appendChild(spouseLine);
    }

    return box;
}

function roleLabel(position) {
    if (position === 1) {
        return "Selected person";
    }

    const parentOf = Math.floor(position / 2);
    const kind = position % 2 === 0 ? "Father" : "Mother";

    if (position === 2 || position === 3) {
        return kind;
    }

    return `${kind} of no. ${parentOf}`;
}

function describeBirth(person) {
    const date = formatBirthDate(person);
    const place = formatPlace(person.birthCity, person.birthState, person.birthCountry);

    const dateText = date === "Unknown" ? "Birth date unknown" : `b. ${date}`;
    const placeText = place === "Unknown" ? "Birth place unknown" : place;

    return `${dateText} · ${placeText}`;
}

function setStatus(element, message) {
    if (element) {
        element.textContent = message;
    }
}
