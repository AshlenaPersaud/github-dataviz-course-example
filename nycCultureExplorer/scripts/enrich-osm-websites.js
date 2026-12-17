const fs = require("fs");

// Load institutions from Wikidata enrichment

const institutions = JSON.parse(
    fs.readFileSync(
        "./data/cultural-institutions-wikidata.json",
        "utf8"
    )
);

// Normalize names for matching

function normalizeName(name) {

    return (name || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

}

// Retrieve websites from OpenStreetMap

async function enrichWebsites() {

    const query = `
        [out:json][timeout:180];

        area["boundary"="administrative"]
            ["wikidata"="Q60"]->.nyc;

        (
            nwr["name"]["website"](area.nyc);
            nwr["name"]["contact:website"](area.nyc);
        );

        out tags center;
    `;

    console.log("Collecting websites from OpenStreetMap...");

    const url =
    "https://overpass-api.de/api/interpreter?data="
    + encodeURIComponent(query);

const response = await fetch(url, {
    headers: {
        "Accept": "application/json",
        "User-Agent": "NYCCulturalExplorer/1.0"
    }
});

    if (!response.ok) {
        throw new Error(
            `OpenStreetMap error: ${response.status}`
        );
    }

    const responseText = await response.text();

let data;

try {

    data = JSON.parse(responseText);

} catch (error) {

    console.log("Server response:");
    console.log(responseText.slice(0, 2000));

    return;

}

    const records = data.elements;

    console.log("OpenStreetMap records collected:", records.length);

    // Organize records by name

    const websiteIndex = new Map();

    records.forEach(record => {

        const tags = record.tags || {};

        const name = normalizeName(tags.name);

        const website =
            tags.website || tags["contact:website"];

        if (!name || !website) {
            return;
        }

        if (!websiteIndex.has(name)) {
            websiteIndex.set(name, []);
        }

        websiteIndex.get(name).push(website);

    });

    let recovered = 0;

    // Match institutions by name

    institutions.forEach(institution => {

        // Preserve existing websites

        if (institution.website?.trim()) {
            return;
        }

        const name = normalizeName(institution.name);

        const websites = [...new Set(
            websiteIndex.get(name) || []
        )];

        // Only use matches with one unique website

        if (websites.length === 1) {

            institution.website = websites[0];
            institution.websiteSource = "OpenStreetMap";

            recovered++;

            console.log(
                institution.name + " → " + institution.website
            );

        }

    });

    // Save updated dataset separately

    fs.writeFileSync(
        "./data/cultural-institutions-osm.json",
        JSON.stringify(institutions, null, 2)
    );

    const withWebsites = institutions.filter(
        institution => institution.website?.trim()
    ).length;

    console.log("\nOSM ENRICHMENT COMPLETE");
    console.log("Total institutions:", institutions.length);
    console.log("New websites recovered:", recovered);
    console.log("Total with websites:", withWebsites);
    console.log("Without websites:", institutions.length - withWebsites);

}

enrichWebsites().catch(console.error);