import { findPersonById } from "./people-find-id.mjs";

export function setParent(people, childId, parentType) {
    const child = findPersonById(people, childId);
    const parent = findPersonById(people, parentId);

    if (!child || !parent) {
        return;
    }

    if (parentType !== "fatherId" && parentType !== "motherId") {
        return;
    }
}

/* Sources: */

/*

    https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else
    https://www.w3schools.com/js/js_conditionals.asp
    https://www.w3schools.com/jsref/jsref_operators.asp
    https://www.w3schools.com/js/js_function_return.asp
    https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Return_values
*/