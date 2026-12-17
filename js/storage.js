// Local storage helpers for the people records.

const PEOPLE_KEY = "people";

export function loadPeople() {
    const savedPeople = localStorage.getItem(PEOPLE_KEY);

    if (savedPeople === null) {
        return [];
    }

    try {
        const people = JSON.parse(savedPeople);
        return Array.isArray(people) ? people : [];
    } catch (error) {
        console.error("Stored people data could not be read:", error);
        return [];
    }
}

export function savePeople(people) {
    localStorage.setItem(PEOPLE_KEY, JSON.stringify(people));
}

export function sortPeople(a, b) {
    const lastA = (a.lastName || "").toLowerCase();
    const lastB = (b.lastName || "").toLowerCase();

    if (lastA < lastB) {
        return -1;
    }

    if (lastA > lastB) {
        return 1;
    }

    const firstA = (a.firstName || "").toLowerCase();
    const firstB = (b.firstName || "").toLowerCase();

    if (firstA < firstB) {
        return -1;
    }

    if (firstA > firstB) {
        return 1;
    }

    return 0;
}

export function getPersonById(id, people) {
    return people.find(function (person) {
        return person.id === id;
    });
}

export function generateId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }

    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
