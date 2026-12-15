// Heritage calculations shared by the home dashboard and the heritage page.
// Everything here is derived from the people stored in the app, so there is a
// single source of truth and no hard-coded country percentages.

import { getCountryName } from "./data.js";

// Returns { entries: [{ country, count, percentage }], total } where total is
// the number of people with a recognized birth country.
export function buildHeritageBreakdown(people) {
    const counts = new Map();

    people.forEach(function (person) {
        if (!person.birthCountry) {
            return;
        }

        const country = getCountryName(person.birthCountry);

        if (country === "Unknown") {
            return;
        }

        counts.set(country, (counts.get(country) || 0) + 1);
    });

    let total = 0;
    counts.forEach(function (count) {
        total += count;
    });

    const entries = Array.from(counts, function (entry) {
        return {
            country: entry[0],
            count: entry[1],
            percentage: total > 0 ? Math.round((entry[1] / total) * 100) : 0
        };
    });

    entries.sort(function (a, b) {
        return b.count - a.count || a.country.localeCompare(b.country);
    });

    // Rounded percentages can add up to 99 or 101; put the difference on the
    // largest share so the chart always closes at 100%.
    if (entries.length > 0) {
        const roundedTotal = entries.reduce(function (sum, entry) {
            return sum + entry.percentage;
        }, 0);
        const difference = 100 - roundedTotal;

        if (difference !== 0 && entries[0].percentage + difference > 0) {
            entries[0].percentage += difference;
        }
    }

    return { entries: entries, total: total };
}

export function getPeopleByCountry(people, country) {
    return people.filter(function (person) {
        return getCountryName(person.birthCountry) === country;
    });
}
