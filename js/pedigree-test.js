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
}

setUpPedigreePage();