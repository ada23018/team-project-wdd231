// People page: add a person, load an existing person, search, and the printable directory.

import { getBirthCountries, getCountryName } from "./data.js";
import { generateId, getPersonById, loadPeople, savePeople, sortPeople } from "./storage.js";

export function initPeople() {
    const form = document.querySelector("#person-form");

    if (!form) {
        return;
    }

    const birthCountry = document.querySelector("#birthCountry");
    const searchInput = document.querySelector("#search-people");
    const relativeChoice = document.querySelector("#relativeChoice");
    const existingPeople = document.querySelector("#existing-people");
    const personList = document.querySelector("#person-list");
    const personModal = document.querySelector("#person-modal");
    const cancelPerson = document.querySelector("#cancel-person");
    const submitMessage = document.querySelector("#submit-message");
    const closeMessage = document.querySelector("#close-message");
    const messageText = document.querySelector("#message-text");
    const personDisplay = document.querySelector("#person-display");
    const peopleCount = document.querySelector("#people-count");
    const printButton = document.querySelector("#print-directory");

    populateCountryOptions(birthCountry);
    refreshDirectory();

    relativeChoice.addEventListener("change", function () {
        if (relativeChoice.value === "new") {
            existingPeople.hidden = true;
            personModal.showModal();
        } else if (relativeChoice.value === "existing") {
            if (personModal.open) {
                personModal.close();
            }
            existingPeople.hidden = false;
            populatePersonList();
        } else {
            if (personModal.open) {
                personModal.close();
            }
            existingPeople.hidden = true;
        }
    });

    function closePersonDialog() {
        if (personModal.open) {
            personModal.close();
        }

        relativeChoice.value = "";
        existingPeople.hidden = true;
    }

    if (cancelPerson) {
        cancelPerson.addEventListener("click", closePersonDialog);
    }

    personModal.addEventListener("click", function (event) {
        if (event.target !== personModal) {
            return;
        }

        const rect = personModal.getBoundingClientRect();
        const inside =
            event.clientX >= rect.left &&
            event.clientX <= rect.right &&
            event.clientY >= rect.top &&
            event.clientY <= rect.bottom;

        if (!inside) {
            closePersonDialog();
        }
    });

    // Escape closes the native dialog.
    personModal.addEventListener("cancel", function () {
        relativeChoice.value = "";
        existingPeople.hidden = true;
    });

    personList.addEventListener("change", function () {
        const selectedPerson = getPersonById(personList.value, loadPeople());

        if (selectedPerson) {
            personDisplay.textContent =
                `${selectedPerson.firstName} ${selectedPerson.lastName}; ` +
                `${selectedPerson.gender}; ` +
                `${selectedPerson.status}; ` +
                `Birth Year: ${selectedPerson.birthYear || "Unknown"}; ` +
                `Birth Country: ${getCountryName(selectedPerson.birthCountry)}`;
        } else {
            personDisplay.textContent = "";
        }
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const genderInput = form.querySelector('input[name="gender"]:checked');
        const statusInput = form.querySelector('input[name="status"]:checked');

        if (!genderInput || !statusInput) {
            return;
        }

        const person = {
            id: generateId(),
            firstName: document.querySelector("#firstName").value.trim(),
            lastName: document.querySelector("#lastName").value.trim(),
            gender: genderInput.value,
            status: statusInput.value,
            birthMonth: document.querySelector("#birthMonth").value,
            birthDay: document.querySelector("#birthDay").value,
            birthYear: document.querySelector("#birthYear").value,
            birthCountry: birthCountry.value
        };

        const people = loadPeople();
        people.push(person);
        savePeople(people);

        if (messageText && submitMessage) {
            messageText.textContent = `${person.firstName} ${person.lastName} was added to your tree!`;
            submitMessage.showModal();
        }

        form.reset();
        closePersonDialog();
        personDisplay.textContent = "";

        refreshDirectory();
    });

    if (closeMessage && submitMessage) {
        closeMessage.addEventListener("click", function () {
            submitMessage.close();
        });
    }

    if (submitMessage) {
        submitMessage.addEventListener("click", function (event) {
            if (event.target === submitMessage) {
                submitMessage.close();
            }
        });
    }

    searchInput.addEventListener("input", function () {
        displayPeople(searchPeople(searchInput.value));
    });

    if (printButton) {
        printButton.addEventListener("click", function () {
            document.body.classList.add("print-directory");
            window.print();
        });

        window.addEventListener("afterprint", function () {
            document.body.classList.remove("print-directory");
        });
    }

    function refreshDirectory() {
        const people = loadPeople();

        populatePersonList();
        peopleCount.textContent = `People in Directory: ${people.length}`;
        displayPeople(people);
    }

    function populatePersonList() {
        personList.innerHTML = '<option value="">Select a Person</option>';

        loadPeople()
            .slice()
            .sort(sortPeople)
            .forEach(function (person) {
                const option = document.createElement("option");
                option.value = person.id;
                option.textContent = `${person.lastName}, ${person.firstName}`;
                personList.appendChild(option);
            });
    }
}

function populateCountryOptions(select) {
    if (!select) {
        return;
    }

    getBirthCountries().forEach(function (country) {
        const option = document.createElement("option");
        option.value = country.value;
        option.textContent = country.name;
        select.appendChild(option);
    });
}

function searchPeople(query) {
    const peopleQuery = query.trim().toLowerCase();
    const people = loadPeople();

    if (!peopleQuery) {
        return people;
    }

    return people.filter(function (person) {
        return (
            (person.firstName || "").toLowerCase().includes(peopleQuery) ||
            (person.lastName || "").toLowerCase().includes(peopleQuery) ||
            String(person.birthYear || "").includes(peopleQuery) ||
            getCountryName(person.birthCountry).toLowerCase().includes(peopleQuery)
        );
    });
}

function displayPeople(people) {
    const peopleDirectory = document.querySelector("#people-directory");
    peopleDirectory.innerHTML = "";

    const sortedPeople = people.slice().sort(sortPeople);

    if (sortedPeople.length === 0) {
        const empty = document.createElement("p");
        empty.className = "meta-text";
        empty.textContent = "Directory is empty.";
        peopleDirectory.appendChild(empty);
        return;
    }

    sortedPeople.forEach(function (person) {
        const card = document.createElement("article");
        card.className = "person-card";
        card.dataset.id = person.id;

        const link = document.createElement("a");
        link.href = `person-details.html?id=${encodeURIComponent(person.id)}`;

        const name = document.createElement("h4");
        name.textContent = `${person.lastName}, ${person.firstName}`;

        const birthInfo = document.createElement("p");
        birthInfo.textContent = `Birth Year: ${person.birthYear || "Unknown"}`;

        const countryInfo = document.createElement("p");
        countryInfo.textContent = `Birth Country: ${getCountryName(person.birthCountry)}`;

        link.append(name, birthInfo, countryInfo);
        card.appendChild(link);
        peopleDirectory.appendChild(card);
    });
}
