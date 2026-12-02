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
        let firstName = false;

        if (person.firstName) {
            firstName = person.firstName.toLowerCase().includes(peopleQuery);
        }

        let lastName = false;

        if (person.lastName) {
            lastName = person.lastName.toLowerCase().includes(peopleQuery);
        }
        

        return firstName ||
            lastName ||
            birthYear.includes(peopleQuery) ||
            country !== undefined && country.name.toLowerCase().includes(peopleQuery);
    });
    return filteredPeople;
}




/* Sources: */

/*
https://www.w3schools.com/jsref/jsref_undefined.asp


*/