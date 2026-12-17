const fs = require("fs");

// Load datasets

const museums = JSON.parse(
    fs.readFileSync("./data/museums-clean.json", "utf8")
);

const institutions = JSON.parse(
    fs.readFileSync(
        "./data/cultural-institutions-verified.json",
        "utf8"
    )
);

// Normalize institution names for matching

function normalizeName(name) {

    return (name || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

}

// Track recovered websites

let recovered = 0;

// Match institutions with museum records

institutions.forEach(institution => {

    // Preserve existing websites

    if (institution.website?.trim()) {
        return;
    }

    const matches = museums.filter(museum =>

        normalizeName(museum.name) ===
        normalizeName(institution.name)

        && museum.website?.trim()

        && museum.postcode
        && institution.postcode

        && museum.postcode === institution.postcode

    );

    // Only use unambiguous matches

    if (matches.length === 1) {

        institution.website = matches[0].website;

        institution.websiteSource =
            "NYC Open Data - Museum Locations";

        recovered++;

        console.log(
            institution.name + " → " + institution.website
        );

    }

});

// Recover remaining manually matched museum websites

const manualMatches = {

    "dcla-94": "http://www.folkartmuseum.org/",

    "dcla-108": "http://www.numismatics.org/",

    "dcla-539": "http://cmany.org/intro.php?pn=home",

    "dcla-1184": "http://www.icp.org/",

    "dcla-1517": "http://www.africanart.org/",

    "dcla-1641": "http://www.nycfiremuseum.org/",

    "dcla-1647": "http://www.nycpolicemuseum.org/",

    "dcla-2047": "http://statenislandusa.com/pages/sandy_ground.html",

    "dcla-2454": "http://www.whitney.org/"

};

let manuallyRecovered = 0;

institutions.forEach(institution => {

    if (
        manualMatches[institution.id] &&
        !institution.website?.trim()
    ) {

        institution.website =
            manualMatches[institution.id];

        institution.websiteSource =
            "NYC Open Data - Museum Locations";

        manuallyRecovered++;
        recovered++;

        console.log(
            "Manual match: " +
            institution.name +
            " → " +
            institution.website
        );

    }

});

console.log(
    "Manually recovered:", manuallyRecovered
);

// Save a separate file for review

fs.writeFileSync(
    "./data/cultural-institutions-enriched.json",
    JSON.stringify(institutions, null, 2)
);

// Display results

console.log("\nWebsite recovery complete!");
console.log("Total institutions:", institutions.length);
console.log("Websites recovered:", recovered);