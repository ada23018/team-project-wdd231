export function toTitleCase(text) {
    let titleCase = "";
    let words = text.toLowerCase().split(" ");

    for (let i = 0; i < words.length; i++) {
        let firstLetter = words[i].charAt(0).toUpperCase();
        let remainingLetters = words[i].slice(1);

        titleCase += firstLetter + remainingLetters + " ";
    }

    return titleCase.trim();
}