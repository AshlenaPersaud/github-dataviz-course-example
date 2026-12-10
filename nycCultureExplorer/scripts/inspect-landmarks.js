
const fs = require("fs");

const data = JSON.parse(
    fs.readFileSync("./data/nyc-landmarks.json", "utf8")
);

// Count records

console.log("Total landmarks:", data.length);


// Count missing information

console.log("\nMissing coordinates:",
    data.filter(item =>
        !item.latitude || !item.longitude
    ).length
);

console.log("Missing names:",
    data.filter(item => !item.lpc_name).length
);

console.log("Missing addresses:",
    data.filter(item => !item.address).length
);


// Count records by borough

const boroughCounts = {};

data.forEach(item => {

    const borough = item.borough || "Unknown";

    boroughCounts[borough] =
        (boroughCounts[borough] || 0) + 1;

});

console.log("\nLandmarks by borough:");
console.table(boroughCounts);


// Count landmark types

const typeCounts = {};

data.forEach(item => {

    const type = item.landmarkty || "Unknown";

    typeCounts[type] =
        (typeCounts[type] || 0) + 1;

});

console.log("\nLandmark types:");
console.table(typeCounts);


// Count designation statuses

const statusCounts = {};

data.forEach(item => {

    const status = item.lpc_sitest || "Unknown";

    statusCounts[status] =
        (statusCounts[status] || 0) + 1;

});

console.log("\nLandmark statuses:");
console.table(statusCounts);


// Check repeated landmark designation numbers

const uniqueIDs = new Set(
    data.map(item => item.lpc_lpnumb).filter(Boolean)
);

console.log("\nUnique designation numbers:",
    uniqueIDs.size
);


// Preview landmark names

console.log("\nFirst 30 landmark names:");

data.slice(0, 30).forEach(item => {

    console.log(item.lpc_name);

});
