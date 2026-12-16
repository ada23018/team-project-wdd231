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
