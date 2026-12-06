import { loadPeople } from "./people-storage.mjs";
import { findPersonById } from "./people-find-id.mjs";
import { searchPeople } from "./people-search.mjs";
import { sortPeople } from "./people-sort.mjs";
import { loadCountries, getCountries } from "./birth-countries.mjs";

let people = [];
let countries = [];

const searchInput = document.querySelector("#person-search");
const searchResults = document.querySelector("#search-results");

async function setUpPedigreePage() {
    people = loadPeople();

    await loadCountries();
    countries = getCountries();

    searchInput.addEventListener("input", function() {
        const peopleQuery = searchInput.value;

        if (peopleQuery.trim() === "") {
            searchResults.innerHTML = "";
            return;
        }

        const filteredPeople = searchPeople(people, peopleQuery, countries);

        filteredPeople.sort(sortPeople);

        searchResults.innerHTML = "";

        filteredPeople.forEach(function(person) {
            const personOption = document.createElement("button");
            personOption.type = "button";

            personOption.addEventListener("click", function() {
                console.log(person);
            });

            const country = countries.find(function(country) {
                return country.value === person.birthCountry;
            });

            let countryName = "Unknown";

            if (country) {
                countryName = country.name;
            }

            personOption.textContent = person.lastName + ", " + person.firstName +
                ", " + person.birthYear + ", " + countryName;
            searchResults.appendChild(personOption);
        });
    });
}

setUpPedigreePage();


/* Sources */

/*
https://www.w3schools.com/jsref/jsref_slice_array.asp
https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/slice


*/