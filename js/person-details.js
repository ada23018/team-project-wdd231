// Person details page: show one person (?id=...) and edit all of their
// recorded details, including spouse links.

import { getBirthCountries, getCountryName } from "./data.js";
import { loadPeople, savePeople } from "./storage.js";

const COUNTRY_SELECTS = [
    "#birthCountry",
    "#christeningCountry",
    "#marriageCountry",
    "#deathCountry",
    "#burialCountry"
];

export function initPersonDetails() {
    const form = document.querySelector("#person-details-form");
    const personInformation = document.querySelector("#person-information");

    if (!form || !personInformation) {
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const personId = params.get("id");
    const people = loadPeople();
    const selectedPerson = people.find(function (person) {
        return person.id === personId;
    });

    populateCountrySelects();

    if (!selectedPerson) {
        personInformation.textContent = "Person not found.";
        return;
    }

    populateSpouseSelect();
    fillForm(selectedPerson);
    renderPerson(selectedPerson);

    const submitModal = document.querySelector("#submit-message");
    const closeButton = document.querySelector(".close-button");

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        selectedPerson.firstName = document.querySelector("#firstName").value;
        selectedPerson.lastName = document.querySelector("#lastName").value;
        selectedPerson.gender = document.querySelector("#gender").value;
        selectedPerson.status = document.querySelector("#status").value;

        const birthDate = document.querySelector("#birthDate").value;

        if (birthDate) {
            const dateParts = birthDate.split("-");

            selectedPerson.birthYear = Number(dateParts[0]);
            selectedPerson.birthMonth = Number(dateParts[1]);
            selectedPerson.birthDay = Number(dateParts[2]);
        } else {
            selectedPerson.birthYear = "";
            selectedPerson.birthMonth = "";
            selectedPerson.birthDay = "";
        }

        selectedPerson.birthCity = document.querySelector("#birthCity").value;
        selectedPerson.birthState = document.querySelector("#birthState").value;
        selectedPerson.birthCountry = document.querySelector("#birthCountry").value;

        selectedPerson.christeningDate = document.querySelector("#christeningDate").value;
        selectedPerson.christeningCity = document.querySelector("#christeningCity").value;
        selectedPerson.christeningState = document.querySelector("#christeningState").value;
        selectedPerson.christeningCountry = document.querySelector("#christeningCountry").value;

        selectedPerson.marriageDate = document.querySelector("#marriageDate").value;
        selectedPerson.marriageCity = document.querySelector("#marriageCity").value;
        selectedPerson.marriageState = document.querySelector("#marriageState").value;
        selectedPerson.marriageCountry = document.querySelector("#marriageCountry").value;

        selectedPerson.deathDate = document.querySelector("#deathDate").value;
        selectedPerson.deathCity = document.querySelector("#deathCity").value;
        selectedPerson.deathState = document.querySelector("#deathState").value;
        selectedPerson.deathCountry = document.querySelector("#deathCountry").value;

        selectedPerson.burialDate = document.querySelector("#burialDate").value;
        selectedPerson.burialCity = document.querySelector("#burialCity").value;
        selectedPerson.burialState = document.querySelector("#burialState").value;
        selectedPerson.burialCountry = document.querySelector("#burialCountry").value;

        updateSpouseLinks(selectedPerson, people);

        savePeople(people);
        renderPerson(selectedPerson);
        showSubmitModal();
    });

    function showSubmitModal() {
        if (!submitModal) {
            return;
        }

        submitModal.setAttribute("aria-hidden", "false");
        submitModal.classList.add("show");
    }

    function hideSubmitModal() {
        if (!submitModal) {
            return;
        }

        submitModal.classList.remove("show");
        submitModal.setAttribute("aria-hidden", "true");
    }

    if (submitModal) {
        submitModal.addEventListener("click", function (event) {
            if (event.target === submitModal) {
                hideSubmitModal();
            }
        });
    }

    if (closeButton) {
        closeButton.addEventListener("click", hideSubmitModal);
    }

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            hideSubmitModal();
        }
    });

    function populateCountrySelects() {
        const countries = getBirthCountries();

        COUNTRY_SELECTS.forEach(function (selector) {
            const select = document.querySelector(selector);

            if (!select) {
                return;
            }

            countries.forEach(function (country) {
                const option = document.createElement("option");
                option.value = country.value;
                option.textContent = country.name;
                select.appendChild(option);
            });
        });
    }

    function populateSpouseSelect() {
        const spouse = document.querySelector("#spouse");

        if (!spouse) {
            return;
        }

        people.forEach(function (person) {
            if (person.id !== selectedPerson.id) {
                const option = document.createElement("option");
                option.value = person.id;
                option.textContent = `${person.firstName} ${person.lastName}`;
                spouse.appendChild(option);
            }
        });

        if (selectedPerson.spouseIds && selectedPerson.spouseIds.length > 0) {
            spouse.value = selectedPerson.spouseIds[0];
        }
    }
}

function fillForm(person) {
    document.querySelector("#firstName").value = person.firstName || "";
    document.querySelector("#lastName").value = person.lastName || "";
    document.querySelector("#gender").value = person.gender || "unknown";
    document.querySelector("#status").value = person.status || "unknown";

    const birthDateInput = document.querySelector("#birthDate");

    if (person.birthYear && person.birthMonth && person.birthDay) {
        birthDateInput.value =
            `${person.birthYear}-` +
            `${String(person.birthMonth).padStart(2, "0")}-` +
            `${String(person.birthDay).padStart(2, "0")}`;
    } else {
        birthDateInput.value = "";
    }

    document.querySelector("#birthCity").value = person.birthCity || "";
    document.querySelector("#birthState").value = person.birthState || "";
    setCountryValue(document.querySelector("#birthCountry"), person.birthCountry);

    document.querySelector("#christeningDate").value = person.christeningDate || "";
    document.querySelector("#christeningCity").value = person.christeningCity || "";
    document.querySelector("#christeningState").value = person.christeningState || "";
    setCountryValue(document.querySelector("#christeningCountry"), person.christeningCountry);

    document.querySelector("#marriageDate").value = person.marriageDate || "";
    document.querySelector("#marriageCity").value = person.marriageCity || "";
    document.querySelector("#marriageState").value = person.marriageState || "";
    setCountryValue(document.querySelector("#marriageCountry"), person.marriageCountry);

    document.querySelector("#deathDate").value = person.deathDate || "";
    document.querySelector("#deathCity").value = person.deathCity || "";
    document.querySelector("#deathState").value = person.deathState || "";
    setCountryValue(document.querySelector("#deathCountry"), person.deathCountry);

    document.querySelector("#burialDate").value = person.burialDate || "";
    document.querySelector("#burialCity").value = person.burialCity || "";
    document.querySelector("#burialState").value = person.burialState || "";
    setCountryValue(document.querySelector("#burialCountry"), person.burialCountry);
}

// Sets a country select from either the stored value (slug) or the display name.
function setCountryValue(select, value) {
    if (!select || !value) {
        return;
    }

    select.value = value;

    if (select.value) {
        return;
    }

    const match = Array.from(select.options).find(function (option) {
        return option.textContent.toLowerCase() === String(value).toLowerCase();
    });

    if (match) {
        select.value = match.value;
    }
}

function updateSpouseLinks(person, people) {
    const spouseId = document.querySelector("#spouse").value;
    let oldSpouseId = "";

    if (person.spouseIds && person.spouseIds.length > 0) {
        oldSpouseId = person.spouseIds[0];
    }

    const oldSpouse = people.find(function (candidate) {
        return candidate.id === oldSpouseId;
    });

    if (oldSpouse) {
        oldSpouse.spouseIds = [];
    }

    if (spouseId) {
        person.spouseIds = [spouseId];
    } else {
        person.spouseIds = [];
    }

    const spousePerson = people.find(function (candidate) {
        return candidate.id === spouseId;
    });

    if (spousePerson) {
        if (!spousePerson.spouseIds) {
            spousePerson.spouseIds = [];
        }

        if (!spousePerson.spouseIds.includes(person.id)) {
            spousePerson.spouseIds.push(person.id);
        }
    }
}

function renderPerson(person) {
    const personInformation = document.querySelector("#person-information");
    personInformation.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = `${person.firstName} ${person.lastName}`;
    personInformation.appendChild(heading);

    const spouseName = getSpouseName(person);

    const rows = [
        ["Gender", titleCase(person.gender)],
        ["Status", titleCase(person.status)],
        ["Birth Date", formatBirthDate(person)],
        ["Birth Place", formatPlace(person.birthCity, person.birthState, person.birthCountry)],
        ["Christening Date", formatDate(person.christeningDate)],
        ["Christening Place", formatPlace(person.christeningCity, person.christeningState, person.christeningCountry)],
        ["Spouse", spouseName],
        ["Marriage Date", formatDate(person.marriageDate)],
        ["Marriage Place", formatPlace(person.marriageCity, person.marriageState, person.marriageCountry)],
        ["Death Date", formatDate(person.deathDate)],
        ["Death Place", formatPlace(person.deathCity, person.deathState, person.deathCountry)],
        ["Burial Date", formatDate(person.burialDate)],
        ["Burial Place", formatPlace(person.burialCity, person.burialState, person.burialCountry)]
    ];

    const list = document.createElement("dl");
    list.className = "detail-grid";

    rows.forEach(function (row) {
        const term = document.createElement("dt");
        term.textContent = row[0];

        const description = document.createElement("dd");
        description.textContent = row[1] || "Unknown";

        list.append(term, description);
    });

    personInformation.appendChild(list);
}

function getSpouseName(person) {
    if (!person.spouseIds || person.spouseIds.length === 0) {
        return "Unknown";
    }

    const people = loadPeople();
    const spouse = people.find(function (candidate) {
        return candidate.id === person.spouseIds[0];
    });

    return spouse ? `${spouse.firstName} ${spouse.lastName}` : "Unknown";
}

function titleCase(text) {
    if (!text) {
        return "Unknown";
    }

    return String(text).charAt(0).toUpperCase() + String(text).slice(1);
}

function formatBirthDate(person) {
    if (!person.birthMonth || !person.birthDay || !person.birthYear) {
        return "Unknown";
    }

    const date = new Date(Number(person.birthYear), Number(person.birthMonth) - 1, Number(person.birthDay));

    if (Number.isNaN(date.getTime())) {
        return "Unknown";
    }

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function formatDate(value) {
    if (!value) {
        return "Unknown";
    }

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return "Unknown";
    }

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function formatPlace(city, state, countryValue) {
    const countryName = getCountryName(countryValue);

    const parts = [city, state, countryName].filter(function (part) {
        return part && part !== "Unknown";
    });

    return parts.length > 0 ? parts.join(", ") : "Unknown";
}
