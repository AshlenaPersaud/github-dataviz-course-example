const fs = require("fs");

const institutions = JSON.parse(
    fs.readFileSync(
        "./data/cultural-institutions-enriched.json",
        "utf8"
    )
);

const searchTerms = [
    "Folk Art",
    "Numismatic",
    "Children's Museum of the Arts",
    "Photography",
    "African Art",
    "Africa Center",
    "Fire Museum",
    "Police Museum",
    "Sandy Ground",
    "Whitney"
];

for (const term of searchTerms) {

    console.log("\nSEARCH:", term);

    const matches = institutions.filter(institution =>
        institution.name.toLowerCase()
            .includes(term.toLowerCase())
    );

    if (matches.length === 0) {
        console.log("No matching institutions");
    }

    matches.forEach(institution => {

        console.log({
            id: institution.id,
            name: institution.name,
            address: institution.address,
            postcode: institution.postcode,
            category: institution.category,
            type: institution.type,
            website: institution.website
        });

    });

}