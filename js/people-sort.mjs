export function sortPeople(a, b) {
    if (a.lastName.toLowerCase() < b.lastName.toLowerCase()) {
        return -1;
    } else if (a.lastName.toLowerCase() > b.lastName.toLowerCase()) {
        return 1;
    }

    if (a.firstName.toLowerCase() < b.firstName.toLowerCase()) {
        return -1;
    } else if (a.firstName.toLowerCase() > b.firstName.toLowerCase()) {
        return 1;
    }

    return 0;
}