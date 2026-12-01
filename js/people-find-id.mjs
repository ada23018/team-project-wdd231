export function findPersonById(people, personId) {
    return people.find(function(person) {
        return person.id === personId;
    });
}