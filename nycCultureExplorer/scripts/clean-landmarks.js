
const fs = require("fs");

const data = JSON.parse(
    fs.readFileSync("./data/nyc-landmarks.json", "utf8")
);


// Convert borough abbreviations

const boroughMapping = {
    MN: "Manhattan",
    BK: "Brooklyn",
    QN: "Queens",
    BX: "Bronx",
    SI: "Staten Island"
};


// Categorize landmarks by their names

function getCategory(item) {

    const name = item.lpc_name.toLowerCase();

    if (
        /theater|theatre|opera house|concert hall|music hall/.test(name)
    ) {
        return "Performing Arts";
    }

    if (
        /library|archive/.test(name)
    ) {
        return "Literature & Humanities";
    }

    if (
        /observatory|planetarium|hall of science/.test(name)
    ) {
        return "Science & Technology";
    }

    if (
        /art museum|art gallery|sculpture|art studio/.test(name)
    ) {
        return "Art & Design";
    }

    if (
        /botanical|aquarium|zoological|zoo\b/.test(name)
    ) {
        return "Nature & Environment";
    }

    if (
        /cinema|motion picture|movie palace/.test(name)
    ) {
        return "Film & Digital Media";
    }

    if (
        /museum/.test(name)
    ) {
        return "General Museums";
    }

    return "History & Heritage";

}


// Retain designated and amended landmarks

const eligibleLandmarks = data.filter(item =>

    ["Designated", "Amended"].includes(item.lpc_sitest)

);


// Standardize landmark records

const cleanedData = eligibleLandmarks.map(item => {

    const latitude = Number(item.latitude);

    const longitude = Number(item.longitude);

    const hasCoordinates = Boolean(
    item.latitude &&
    item.longitude &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= 40.49 &&
    latitude <= 40.92 &&
    longitude >= -74.26 &&
    longitude <= -73.68
);

    return {

        id: `landmark-${item.lpc_lpnumb || "unknown"}-${item.block || "0"}-${item.lot || "0"}-${item.borough || "unknown"}-${item.lpc_name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,

        name: item.lpc_name.trim(),

        address: item.address?.trim() || "",

        city: "New York",

        state: "NY",

        postcode: "",

        borough: boroughMapping[item.borough] || "Unknown",

        category: getCategory(item),

        originalCategory: item.landmarkty || "Individual Landmark",

        type: "Landmark",

        phone: "",

        latitude: hasCoordinates ? latitude : null,

        longitude: hasCoordinates ? longitude : null,

        hasCoordinates: hasCoordinates,

        designationNumber: item.lpc_lpnumb || "",

        designationDate: item.desdate?.split("T")[0] || "",

        status: item.lpc_sitest,

        alternateName: item.lpc_altern || "",

        landmarkReport: item.url_report || "",

        publicAccess: "Not verified",

        source: "NYC Landmarks Preservation Commission"

    };

});


// Save cleaned data

fs.writeFileSync(
    "./data/landmarks-clean.json",
    JSON.stringify(cleanedData, null, 2)
);


// Count categories

const categoryCounts = {};

cleanedData.forEach(item => {

    categoryCounts[item.category] =
        (categoryCounts[item.category] || 0) + 1;

});


// Display results

console.log("Landmark cleaning complete!");

console.log("Original records:", data.length);

console.log("Retained records:", cleanedData.length);

console.log("Excluded records:",
    data.length - cleanedData.length
);

console.log("Records with coordinates:",
    cleanedData.filter(item => item.hasCoordinates).length
);

console.log("Unique generated IDs:",
    new Set(cleanedData.map(item => item.id)).size
);

console.log("\nLandmark categories:");

console.table(categoryCounts);

console.log("\nExample cleaned record:");

console.log(cleanedData[0]);
