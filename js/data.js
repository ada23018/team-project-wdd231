// Shared data access for the JSON files that ship with the app.

let birthCountries = [];

export async function loadBirthCountries() {
    const response = await fetch("data/birthCountries.json");

    if (!response.ok) {
        throw new Error(`Could not load birth countries (HTTP ${response.status}).`);
    }

    birthCountries = await response.json();
}

export function getBirthCountries() {
    return birthCountries;
}

// People store the country "value" (a lowercase slug). Match either the slug
// or the display name so older saved records keep working.
export function getCountryName(countryValue) {
    if (!countryValue) {
        return "Unknown";
    }

    const normalized = String(countryValue).toLowerCase();
    const country = birthCountries.find(function (item) {
        return item.value.toLowerCase() === normalized || item.name.toLowerCase() === normalized;
    });

    return country ? country.name : "Unknown";
}
