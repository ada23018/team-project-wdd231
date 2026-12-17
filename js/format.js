// Display formatting for dates, places, and names.

import { getCountryName } from "./data.js";

const DATE_OPTIONS = {
    day: "numeric",
    month: "long",
    year: "numeric"
};

// Formats an ISO date string ("1900-04-15").
export function formatDate(value) {
    if (!value) {
        return "Unknown";
    }

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return "Unknown";
    }

    return date.toLocaleDateString("en-GB", DATE_OPTIONS);
}

// Formats the month/day/year fields stored on a person record.
export function formatBirthDate(person) {
    if (!person || !person.birthMonth || !person.birthDay || !person.birthYear) {
        return "Unknown";
    }

    const date = new Date(
        Number(person.birthYear),
        Number(person.birthMonth) - 1,
        Number(person.birthDay)
    );

    if (Number.isNaN(date.getTime())) {
        return "Unknown";
    }

    return date.toLocaleDateString("en-GB", DATE_OPTIONS);
}

// Joins a city, state, and country, skipping the parts that are missing.
export function formatPlace(city, state, countryValue) {
    const countryName = getCountryName(countryValue);

    const parts = [city, state, countryName].filter(function (part) {
        return part && part !== "Unknown";
    });

    return parts.length > 0 ? parts.join(", ") : "Unknown";
}

export function fullName(person) {
    if (!person) {
        return "Unknown";
    }

    const name = [person.firstName, person.lastName]
        .filter(Boolean)
        .join(" ")
        .trim();

    return name || "Unnamed person";
}

export function titleCase(text) {
    if (!text) {
        return "";
    }

    return String(text).charAt(0).toUpperCase() + String(text).slice(1);
}
