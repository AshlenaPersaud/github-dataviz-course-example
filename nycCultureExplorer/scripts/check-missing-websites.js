const fs = require("fs");

const museums = JSON.parse(
    fs.readFileSync("./data/museums-clean.json", "utf8")
);

const institutions = JSON.parse(
    fs.readFileSync(
        "./data/cultural-institutions-enriched.json",
        "utf8"
    )
);

function normalizeURL(url) {

    return (url || "")
        .trim()
        .toLowerCase()
        .replace(/^https?:\/\//, "")
        .replace(/^www\./, "")
        .replace(/\/+$/, "");

}

const existingURLs = new Set(
    institutions
        .filter(institution => institution.website)
        .map(institution => normalizeURL(institution.website))
);

const missing = museums.filter(museum =>

    museum.website &&
    !existingURLs.has(normalizeURL(museum.website))

);

console.log("Missing museum websites:\n");

missing.forEach(museum => {

    console.log("Name:", museum.name);
    console.log("Address:", museum.address);
    console.log("ZIP:", museum.postcode);
    console.log("Website:", museum.website);
    console.log("------------------------------");

});

console.log("Total missing:", missing.length);