// Single ES module entry point for every page.
// Each page module guards for the elements it needs, so all of them can be
// initialized safely no matter which page is open.

import { loadBirthCountries } from "./data.js";
import { initNav } from "./nav.js";
import { initDashboard } from "./dashboard.js";
import { initHeritage } from "./heritage.js";
import { initPedigree } from "./pedigree.js";
import { initPeople } from "./people.js";
import { initPersonDetails } from "./person-details.js";
import { initFamilyGroup } from "./family-group.js";

initNav();

// Country names are shared by several pages, so load them once before the page
// modules run.
try {
    await loadBirthCountries();
} catch (error) {
    console.error(error);
}

initDashboard();
initHeritage();
initPedigree();
initPeople();
initPersonDetails();
initFamilyGroup();
