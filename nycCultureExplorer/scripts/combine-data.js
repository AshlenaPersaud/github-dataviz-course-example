
const fs = require("fs");
const path = require("path");

// Load both cleaned datasets
const dclaPath = path.join(
  __dirname,
  "../data/cultural-institutions-clean.json"
);

const museumPath = path.join(
  __dirname,
  "../data/museums-clean.json"
);

const dcla = JSON.parse(
  fs.readFileSync(dclaPath, "utf8")
);

const museums = JSON.parse(
  fs.readFileSync(museumPath, "utf8")
);

// Combine both datasets
const combined = [...dcla, ...museums];

// Identify potential duplicates by name
const seen = new Set();

const uniqueInstitutions = combined.filter(item => {
  const name = item.name.toLowerCase().trim();

  if (seen.has(name)) {
    return false;
  }

  seen.add(name);
  return true;
});

// Save master dataset
const outputPath = path.join(
  __dirname,
  "../data/cultural-institutions.json"
);

fs.writeFileSync(
  outputPath,
  JSON.stringify(uniqueInstitutions, null, 2)
);

// Display results
console.log("\nMASTER DATASET CREATED");
console.log("----------------------");

console.log("DCLA records:", dcla.length);
console.log("Museum records:", museums.length);
console.log("Combined before duplicates:", combined.length);
console.log("Unique institutions:", uniqueInstitutions.length);
console.log("Potential duplicates removed:", combined.length - uniqueInstitutions.length);

console.log("Saved to:", outputPath);
