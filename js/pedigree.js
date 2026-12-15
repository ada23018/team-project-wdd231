// Pedigree page: date stamp and the sample record card.

const samplePerson = {
    relationship: "Self",
    firstName: "John",
    lastName: "Smith",
    birthDate: "1880-01-23",
    birthCounty: "El Paso",
    birthCity: "Colorado Springs",
    birthState: "CO",
    birthCountry: "United States",
    deathDate: "1942-12-28",
    deathCounty: "Converse",
    deathCity: "Casper",
    deathState: "WY",
    deathCountry: "United States",
    spouseFirstName: "Wilhelmina",
    spouseLastName: "Falconer",
    marriageDate: "1900-04-15",
    marriageCounty: "Chaffee",
    marriageCity: "Salida",
    marriageState: "CO",
    marriageCountry: "United States"
};

export function initPedigree() {
    const container = document.querySelector("#person-container");

    if (!container) {
        return;
    }

    const dateElement = document.querySelector("#todaysDate");

    if (dateElement) {
        dateElement.textContent = `Printed: ${new Date().toLocaleDateString()}`;
    }

    container.innerHTML = createPersonTemplate(samplePerson);
}

function createPersonTemplate(person) {
    return `
        <div class="person-box">
            <h3>Name: ${person.firstName} ${person.lastName}</h3>
            <p><strong>Relationship:</strong> ${person.relationship}</p>
            <p><strong>Birth date:</strong> ${person.birthDate}</p>
            <p><strong>Birthplace:</strong> ${person.birthCounty}, ${person.birthCity}, ${person.birthState}, ${person.birthCountry}</p>
            <p><strong>Marriage date:</strong> ${person.marriageDate}</p>
            <p><strong>Marriage place:</strong> ${person.marriageCounty}, ${person.marriageCity}, ${person.marriageState}, ${person.marriageCountry}</p>
            <p><strong>Death date:</strong> ${person.deathDate}</p>
            <p><strong>Death place:</strong> ${person.deathCounty}, ${person.deathCity}, ${person.deathState}, ${person.deathCountry}</p>
            <p><strong>Spouse:</strong> ${person.spouseFirstName} ${person.spouseLastName}</p>
        </div>
    `;
}
