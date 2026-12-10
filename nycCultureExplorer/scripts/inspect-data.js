
const fs = require("fs");
const path = require("path");

// Load our collected dataset
const filePath = path.join(
  __dirname,
  "../data/dcla-cultural-organizations.json"
);

const data = JSON.parse(fs.readFileSync(filePath, "utf8"));

// Count records missing important information
const missingCoordinates = data.filter(
  item => !item.latitude || !item.longitude
).length;

const missingDiscipline = data.filter(
  item => !item.discipline
).length;

const missingAddress = data.filter(
  item => !item.address
).length;

// Count organizations by borough
const boroughCounts = {};

data.forEach(item => {
  const borough = item.borough || "Unknown";

  boroughCounts[borough] =
    (boroughCounts[borough] || 0) + 1;
});

// Display results
console.log("\nNYC CULTURAL DATA AUDIT");
console.log("------------------------");

console.log("Total organizations:", data.length);

console.log("Missing coordinates:", missingCoordinates);

console.log("Missing discipline:", missingDiscipline);

console.log("Missing address:", missingAddress);

console.log("\nOrganizations by borough:");

console.table(boroughCounts);
