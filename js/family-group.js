// Record page: fills the family group form from the people in local storage
// and prints it. Print styling lives in styles/family-group.css.

import { getCountryName } from "./data.js";
import { loadPeople, sortPeople } from "./storage.js";

const DATE_OPTIONS = {
    day: "numeric",
    month: "long",
    year: "numeric"
};

const PERSON_FIELDS = [
    "name",
    "birth-date",
    "birth-country",
    "christening-date",
    "christening-place",
    "marriage-date",
    "marriage-place",
    "death-date",
    "death-place",
    "burial-date",
    "burial-place",
    "spouse"
];

const PERSON_SELECTS = [
    {
        select: "#husband-choice",
        prefix: "husband",
        parents: [
            { select: "#husband-father-choice", name: "#husband-father-name", status: "#husband-father-status" },
            { select: "#husband-mother-choice", name: "#husband-mother-name", status: "#husband-mother-status" }
        ]
    },
    {
        select: "#wife-choice",
        prefix: "wife",
        parents: [
            { select: "#wife-father-choice", name: "#wife-father-name", status: "#wife-father-status" },
            { select: "#wife-mother-choice", name: "#wife-mother-name", status: "#wife-mother-status" }
        ]
    },
    {
        select: "#child1-choice",
        prefix: "child1",
        parents: []
    },
    {
        select: "#child2-choice",
        prefix: "child2",
        parents: []
    }
];

export function initFamilyGroup() {
    const printButton = document.querySelector("#print-record");

    if (!printButton) {
        return;
    }

    const people = loadPeople().slice().sort(sortPeople);

    function getPerson(id) {
        return people.find(function (person) {
            return person.id === id;
        });
    }

    const dropdowns = [
        "#husband-choice",
        "#wife-choice",
        "#child1-choice",
        "#child2-choice",
        "#husband-father-choice",
        "#husband-mother-choice",
        "#wife-father-choice",
        "#wife-mother-choice"
    ];

    dropdowns.forEach(function (selector) {
        populateDropdown(document.querySelector(selector));
    });

    PERSON_SELECTS.forEach(function (config) {
        const select = document.querySelector(config.select);

        if (!select) {
            return;
        }

        select.addEventListener("change", function () {
            const selectedPerson = getPerson(select.value);

            fillPersonRecord(config.prefix, selectedPerson);

            if (!selectedPerson) {
                config.parents.forEach(clearParentChoice);
            }
        });
    });

    PERSON_SELECTS.forEach(function (config) {
        config.parents.forEach(function (parent) {
            const select = document.querySelector(parent.select);

            if (!select) {
                return;
            }

            select.addEventListener("change", function () {
                fillParent(parent, getPerson(select.value));
            });
        });
    });

    printButton.addEventListener("click", function () {
        window.print();
    });

    function populateDropdown(select) {
        if (!select) {
            return;
        }

        people.forEach(function (person) {
            const option = document.createElement("option");
            option.value = person.id;
            option.textContent = `${person.lastName}, ${person.firstName}`;
            select.appendChild(option);
        });
    }
}

function clearParentChoice(parent) {
    const select = document.querySelector(parent.select);

    if (select) {
        select.value = "";
    }

    fillParent(parent, null);
}

function fillParent(parent, person) {
    setText(parent.name, person ? fullName(person) : "");
    setText(parent.status, person ? person.status || "" : "");
}

function fillPersonRecord(prefix, person) {
    if (!person) {
        PERSON_FIELDS.forEach(function (field) {
            setText(`${prefix}-${field}`, "");
        });

        setGender(prefix, "");

        return;
    }

    setText(`${prefix}-name`, fullName(person));
    setText(`${prefix}-birth-date`, formatBirthDate(person));
    setText(`${prefix}-birth-country`, formatPlace(person.birthCity, person.birthState, person.birthCountry));
    setText(`${prefix}-christening-date`, formatDate(person.christeningDate));
    setText(`${prefix}-christening-place`, formatPlace(person.christeningCity, person.christeningState, person.christeningCountry));
    setText(`${prefix}-marriage-date`, formatDate(person.marriageDate));
    setText(`${prefix}-marriage-place`, formatPlace(person.marriageCity, person.marriageState, person.marriageCountry));
    setText(`${prefix}-death-date`, formatDate(person.deathDate));
    setText(`${prefix}-death-place`, formatPlace(person.deathCity, person.deathState, person.deathCountry));
    setText(`${prefix}-burial-date`, formatDate(person.burialDate));
    setText(`${prefix}-burial-place`, formatPlace(person.burialCity, person.burialState, person.burialCountry));
    setText(`${prefix}-spouse`, getSpouseName(person));

    setGender(prefix, person.gender);
}

function setGender(prefix, gender) {
    const genderCell = document.querySelector(`#${prefix}-gender`);

    if (!genderCell) {
        return;
    }

    const male = gender === "male" ? "☑" : "☐";
    const female = gender === "female" ? "☑" : "☐";

    genderCell.innerHTML = `${male} Male<br>${female} Female`;
}

function getSpouseName(person) {
    if (!person.spouseIds || person.spouseIds.length === 0) {
        return "";
    }

    const people = loadPeople();
    const spouse = people.find(function (candidate) {
        return candidate.id === person.spouseIds[0];
    });

    return spouse ? fullName(spouse) : "";
}

function fullName(person) {
    return `${person.firstName} ${person.lastName}`;
}

// Accepts either a bare id ("husband-name") or a selector ("#husband-name").
function setText(target, value) {
    const selector = target.startsWith("#") ? target : `#${target}`;
    const element = document.querySelector(selector);

    if (element) {
        element.textContent = value;
    }
}

function formatBirthDate(person) {
    if (!person.birthMonth || !person.birthDay || !person.birthYear) {
        return "Unknown";
    }

    const date = new Date(Number(person.birthYear), Number(person.birthMonth) - 1, Number(person.birthDay));

    if (Number.isNaN(date.getTime())) {
        return "Unknown";
    }

    return date.toLocaleDateString("en-GB", DATE_OPTIONS);
}

function formatDate(value) {
    if (!value) {
        return "Unknown";
    }

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return "Unknown";
    }

    return date.toLocaleDateString("en-GB", DATE_OPTIONS);
}

function formatPlace(city, state, countryValue) {
    const countryName = getCountryName(countryValue);

    const parts = [city, state, countryName].filter(function (part) {
        return part && part !== "Unknown";
    });

    return parts.length > 0 ? parts.join(", ") : "Unknown";
}
