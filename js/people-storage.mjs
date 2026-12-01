export function loadPeople() {
    const savedPeople = localStorage.getItem("people");

    if(savedPeople !== null) {
        return JSON.parse(savedPeople);
    } else {
        return [];
    }
}

export function savedPeople(people) {
    localStorage.setItem("people", JSON.stringify(people));
}