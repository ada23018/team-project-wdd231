// Heritage page: country cards and the country details dialog.

import { buildHeritageBreakdown, getPeopleByCountry } from "./heritage-data.js";
import { loadPeople, sortPeople } from "./storage.js";

export function initHeritage() {
    const container = document.querySelector("#countryContainer");

    if (!container) {
        return;
    }

    const people = loadPeople();
    const breakdown = buildHeritageBreakdown(people);
    const entries = breakdown.entries;
    const total = breakdown.total;

    const modal = document.querySelector("#countryModal");
    const closeButton = document.querySelector("#closeModal");
    const summary = document.querySelector("#heritage-summary");

    if (summary) {
        summary.textContent =
            total > 0
                ? `Based on ${total} ${total === 1 ? "person" : "people"} with a recorded birth country.`
                : "No birth countries have been recorded yet.";
    }

    container.innerHTML = "";

    if (entries.length === 0) {
        container.appendChild(createEmptyState());
    } else {
        entries.forEach(function (entry) {
            container.appendChild(createCountryCard(entry, total));
        });
    }

    function openCountry(countryName) {
        const entry = entries.find(function (candidate) {
            return candidate.country === countryName;
        });

        if (!entry || !modal) {
            return;
        }

        document.querySelector("#modalCountryName").textContent = entry.country;
        document.querySelector("#modalCountryInfo").textContent =
            `${entry.count} of ${total} ${total === 1 ? "person" : "people"} ` +
            `(${entry.percentage}%) ${entry.count === 1 ? "was" : "were"} born in ${entry.country}.`;

        fillPeopleList(entry.country);
        modal.showModal();
    }

    function fillPeopleList(countryName) {
        const list = document.querySelector("#modalPeopleList");

        if (!list) {
            return;
        }

        list.innerHTML = "";

        const bornThere = getPeopleByCountry(people, countryName).slice().sort(sortPeople);

        bornThere.forEach(function (person) {
            const item = document.createElement("li");

            const link = document.createElement("a");
            link.href = `person-details.html?id=${encodeURIComponent(person.id)}`;
            link.textContent = `${person.firstName} ${person.lastName}`;

            const meta = document.createElement("span");
            meta.className = "person-meta";
            meta.textContent = person.birthYear ? `b. ${person.birthYear}` : "Birth year unknown";

            item.append(link, meta);
            list.appendChild(item);
        });
    }

    if (closeButton && modal) {
        closeButton.addEventListener("click", function () {
            modal.close();
        });
    }

    if (modal) {
        // Close when the backdrop is clicked.
        modal.addEventListener("click", function (event) {
            if (event.target !== modal) {
                return;
            }

            const rect = modal.getBoundingClientRect();
            const inside =
                event.clientX >= rect.left &&
                event.clientX <= rect.right &&
                event.clientY >= rect.top &&
                event.clientY <= rect.bottom;

            if (!inside) {
                modal.close();
            }
        });
    }

    // Cards open the dialog for their country.
    container.addEventListener("click", function (event) {
        const button = event.target.closest("[data-country]");

        if (button) {
            openCountry(button.dataset.country);
        }
    });

    // Shareable link: heritage.html?country=Germany
    const requestedCountry = new URLSearchParams(window.location.search).get("country");

    if (requestedCountry) {
        openCountry(requestedCountry);
    }
}

function createCountryCard(entry, total) {
    const card = document.createElement("article");
    card.className = "country-card";

    const heading = document.createElement("h3");
    heading.textContent = entry.country;
    card.appendChild(heading);

    const percentage = document.createElement("p");
    percentage.className = "country-percentage";
    percentage.textContent = `${entry.percentage}% of recorded origins`;
    card.appendChild(percentage);

    const count = document.createElement("p");
    count.textContent = `${entry.count} ${entry.count === 1 ? "person" : "people"} of ${total} in your tree`;
    card.appendChild(count);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn-secondary";
    button.dataset.country = entry.country;
    button.textContent = "View Details";
    button.setAttribute("aria-label", `View people born in ${entry.country}`);
    card.appendChild(button);

    return card;
}

function createEmptyState() {
    const card = document.createElement("article");
    card.className = "country-card empty-state";

    const heading = document.createElement("h3");
    heading.textContent = "No countries yet";
    card.appendChild(heading);

    const message = document.createElement("p");
    message.textContent = "Birth countries appear here once you add people to your tree. ";
    card.appendChild(message);

    const link = document.createElement("a");
    link.className = "btn-secondary";
    link.href = "people.html";
    link.textContent = "Add a person";
    card.appendChild(link);

    return card;
}
