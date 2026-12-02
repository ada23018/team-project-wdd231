export function formatDate(date) {
    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

/* Sources: */

/*
https://www.w3schools.com/jsref/jsref_tolocaledatestring.asp
https://www.w3schools.com/js/js_dates.asp
https://www.w3schools.com/js/js_date_formats.asp
https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date
http://articles.familysearch.org/hc/en-us/articles/41811931626907-How-do-I-enter-dates-and-places-into-Family-Tree
https://bcgcertification.org/skillbuilding-date-calculations
https://magazine.myheritage.com/guides-and-tips/understanding-dates-five-common-mistakes-to-avoid/
*/

/* Notes: */
/*
en-GB is British English and it formats the date as:
1 December 2026
On FamilySearch.org, the dates have a standardized form and are in the British English date format. Ancestry.com also uses the Gregorian date format.
*/