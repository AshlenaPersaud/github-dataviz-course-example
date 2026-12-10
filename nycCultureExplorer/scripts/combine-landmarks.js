
const fs = require("fs");

// Load existing cultural institutions

const institutions = JSON.parse(
    fs.readFileSync(
        "./data/cultural-institutions-refined.json",
        "utf8"
    )
);


// Load cleaned landmarks

const landmarks = JSON.parse(
    fs.readFileSync(
        "./data/landmarks-clean.json",
        "utf8"
    )
);


// Normalize names for comparison

function normalizeName(name) {

    return name.toLowerCase()
        .replace(/[^a-z0-9]/g, "");

}


// Combine datasets while preserving existing IDs

const combinedData = [...institutions];

const matchedLandmarks = [];

let addedLandmarks = 0;


landmarks.forEach(landmark => {

    const existing = combinedData.find(item =>

        normalizeName(item.name) ===
        normalizeName(landmark.name) &&

        item.borough === landmark.borough &&

        item.hasCoordinates &&
        landmark.hasCoordinates &&

        Math.abs(item.latitude - landmark.latitude) < 0.001 &&
        Math.abs(item.longitude - landmark.longitude) < 0.001

    );


    if (existing) {

        // Preserve the existing institution ID

        existing.isLandmark = true;

        existing.designationNumber =
            landmark.designationNumber;

        existing.designationDate =
            landmark.designationDate;

        existing.landmarkReport =
            landmark.landmarkReport;

        existing.publicAccess = "Not verified";

        matchedLandmarks.push(landmark.name);

    } else {

        combinedData.push({
            ...landmark,
            isLandmark: true
        });

        addedLandmarks++;

    }

});


// Verify unique IDs

const uniqueIDs = new Set(
    combinedData.map(item => item.id)
);

if (uniqueIDs.size !== combinedData.length) {

    throw new Error("Duplicate IDs detected!");

}


// Save the new master dataset

fs.writeFileSync(
    "./data/cultural-institutions-final.json",
    JSON.stringify(combinedData, null, 2)
);


// Count cultural categories

const categoryCounts = {};

combinedData.forEach(item => {

    categoryCounts[item.category] =
        (categoryCounts[item.category] || 0) + 1;

});


// Display results

console.log("Dataset integration complete!");

console.log("Original institutions:", institutions.length);

console.log("Landmark records:", landmarks.length);

console.log("Landmarks matched to existing records:",
    matchedLandmarks.length
);

console.log("New landmarks added:", addedLandmarks);

console.log("Final combined records:", combinedData.length);

console.log("Unique IDs:", uniqueIDs.size);

console.log("Records with coordinates:",
    combinedData.filter(item => item.hasCoordinates).length
);

console.log("Records without coordinates:",
    combinedData.filter(item => !item.hasCoordinates).length
);

console.log("\nMatched landmarks:");

console.log(matchedLandmarks);

console.log("\nFinal cultural categories:");

console.table(categoryCounts);
