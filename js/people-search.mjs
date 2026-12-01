export function searchPeople(people, peopleQuery, countries) {
    peopleQuery = peopleQuery.toLowerCase();
    
    const filteredPeople = people.filter(function(person) {
        const country = countries.find(function(country) {
            return country.value === person.birthCountry;
        });

        let birthYear = "";

        if (person.birthYear) {
            birthYear = person.birthYear.toString();
        }
        
        return person.firstName.toLowerCase().includes(peopleQuery) ||
        person.lastName.toLowerCase().includes(peopleQuery) ||
        birthYear.includes(peopleQuery) ||
        country !== undefined && country.name.toLowerCase().includes(peopleQuery);
    });
    return filteredPeople;
}




/* Sources: */

/*
https://www.w3schools.com/jsref/jsref_undefined.asp


*/