
const fs = require("fs");

const data = JSON.parse(
    fs.readFileSync(
        "./data/cultural-institutions-final.json",
        "utf8"
    )
);


// Normalize institution names

function normalizeName(name) {

    return name.toLowerCase()
        .replace(/[^a-z0-9]/g, "");

}


// Names approved for merging

const mergeNames = [

    "American Museum of Natural History",
    "Brooklyn Institute of Arts and Sciences",
    "I Giullari di Piazza, Inc.",
    "Metropolitan Museum of Art",
    "New-York Historical Society",
    "Bowne House",
    "Gracie Mansion",
    "Solomon R. Guggenheim Museum",
    "Theodore Roosevelt Birthplace"

].map(normalizeName);


const removedIDs = new Set();

const idAliases = {};

let recoveredCoordinates = 0;

let recoveredBoroughs = 0;


// Merge reviewed institutions

mergeNames.forEach(name => {

    const matches = data.filter(item =>
        normalizeName(item.name) === name
    );

    if (matches.length !== 2) {

        console.log("Skipped unexpected group:", name);

        return;

    }


    // Prioritize the original institution

    const primary =
        matches.find(item =>
            item.type !== "Landmark"
        ) || matches[0];

    const secondary = matches.find(item =>
        item.id !== primary.id
    );


    // Recover missing coordinates

    if (
        !primary.hasCoordinates &&
        secondary.hasCoordinates
    ) {

        primary.latitude = secondary.latitude;

        primary.longitude = secondary.longitude;

        primary.hasCoordinates = true;

        recoveredCoordinates++;

    }


    // Recover missing borough

    if (
        (!primary.borough ||
        primary.borough === "Unknown") &&
        secondary.borough &&
        secondary.borough !== "Unknown"
    ) {

        primary.borough = secondary.borough;

        recoveredBoroughs++;

    }


    // Recover missing contact information

    primary.address =
        primary.address || secondary.address || "";

    primary.phone =
        primary.phone || secondary.phone || "";

    primary.website =
        primary.website || secondary.website || "";

    primary.postcode =
        primary.postcode || secondary.postcode || "";


    // Preserve alternative addresses

    primary.alternateAddresses = [
        ...new Set([
            ...(primary.alternateAddresses || []),
            secondary.address
        ].filter(address =>
            address && address !== primary.address
        ))
    ];


    // Preserve landmark information

    if (
        secondary.isLandmark ||
        secondary.type === "Landmark"
    ) {

        primary.isLandmark = true;

        primary.designationNumber =
            primary.designationNumber ||
            secondary.designationNumber || "";

        primary.designationDate =
            primary.designationDate ||
            secondary.designationDate || "";

        primary.landmarkReport =
            primary.landmarkReport ||
            secondary.landmarkReport || "";

        primary.publicAccess = "Not verified";

    }


    // Preserve both data sources

    primary.sources = [
        ...new Set([
            ...(primary.sources || []),
            primary.source,
            ...(secondary.sources || []),
            secondary.source
        ].filter(Boolean))
    ];


    // Track removed IDs for saved-place migration

    idAliases[secondary.id] = primary.id;

    removedIDs.add(secondary.id);

    console.log("Merged:", primary.name);

});


// Remove merged secondary records

const finalData = data.filter(item =>
    !removedIDs.has(item.id)
);


// Verify unique IDs

const uniqueIDs = new Set(
    finalData.map(item => item.id)
);

if (uniqueIDs.size !== finalData.length) {

    throw new Error("Duplicate IDs detected!");

}


// Save corrected dataset

fs.writeFileSync(
    "./data/cultural-institutions-verified.json",
    JSON.stringify(finalData, null, 2)
);


// Save ID mappings

fs.writeFileSync(
    "./data/institution-id-aliases.json",
    JSON.stringify(idAliases, null, 2)
);


// Display results

console.log("\nDuplicate resolution complete!");

console.log("Original records:", data.length);

console.log("Merged records:", removedIDs.size);

console.log("Final records:", finalData.length);

console.log("Unique IDs:", uniqueIDs.size);

console.log("Recovered coordinates:",
    recoveredCoordinates
);

console.log("Recovered boroughs:",
    recoveredBoroughs
);

console.log("Records with coordinates:",
    finalData.filter(item => item.hasCoordinates).length
);

console.log("Records without coordinates:",
    finalData.filter(item => !item.hasCoordinates).length
);
