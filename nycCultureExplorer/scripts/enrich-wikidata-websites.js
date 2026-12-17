const fs = require("fs");

// Load existing institutions

const institutions = JSON.parse(
    fs.readFileSync(
        "./data/cultural-institutions-enriched.json",
        "utf8"
    )
);

// Normalize names for matching

function normalizeName(name) {

    return (name || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

}

// Retrieve websites from Wikidata

async function enrichWebsites() {

    const query = `
        SELECT DISTINCT ?item ?name ?website WHERE {

            ?item wdt:P131+ wd:Q60;
                  wdt:P856 ?website;
                  rdfs:label ?name.

            FILTER(LANG(?name) = "en")

        }
    `;

    const url =
        "https://query.wikidata.org/sparql?format=json&query="
        + encodeURIComponent(query);

    console.log("Collecting websites from Wikidata...");

    const response = await fetch(url, {
        headers: {
            "Accept": "application/sparql-results+json",
            "User-Agent": "NYCCulturalExplorer/1.0"
        }
    });

    if (!response.ok) {
        throw new Error(`Wikidata error: ${response.status}`);
    }

    const data = await response.json();

    const records = data.results.bindings;

    console.log("Wikidata records collected:", records.length);

    let recovered = 0;

    // Match institutions by name

    institutions.forEach(institution => {

        // Preserve existing websites

        if (institution.website?.trim()) {
            return;
        }

        const matches = records.filter(record =>

            normalizeName(record.name.value) ===
            normalizeName(institution.name)

        );

        // Only use unambiguous matches

        const websites = [...new Set(
            matches.map(record => record.website.value)
        )];

        const entities = [...new Set(
            matches.map(record => record.item.value)
        )];

        if (websites.length === 1 && entities.length === 1) {

            institution.website = websites[0];
            institution.websiteSource = "Wikidata";

            recovered++;

            console.log(
                institution.name + " → " + institution.website
            );

        }

    });

    // Save updated dataset separately

    fs.writeFileSync(
        "./data/cultural-institutions-wikidata.json",
        JSON.stringify(institutions, null, 2)
    );

    const withWebsites = institutions.filter(
        institution => institution.website?.trim()
    ).length;

    console.log("\nWIKIDATA ENRICHMENT COMPLETE");
    console.log("Total institutions:", institutions.length);
    console.log("New websites recovered:", recovered);
    console.log("Total with websites:", withWebsites);
    console.log("Without websites:", institutions.length - withWebsites);

}

enrichWebsites().catch(console.error);