
const fs = require("fs");
const path = require("path");

// Load original dataset
const inputPath = path.join(
  __dirname,
  "../data/dcla-cultural-organizations.json"
);

const data = JSON.parse(
  fs.readFileSync(inputPath, "utf8")
);

// Clean and organize each organization
const cleanedData = data.map((item, index) => {

  const latitude = Number(item.latitude);
  const longitude = Number(item.longitude);

  // Check whether coordinates are valid
  const hasCoordinates =
    item.latitude &&
    item.longitude &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  return {
    id: `dcla-${index + 1}`,

    name: item.organization_name?.trim() || "Unnamed Organization",

    address: item.address?.trim() || "",

    city: item.city || "",
    state: item.state || "NY",
    postcode: item.postcode || "",

    borough: item.borough?.trim() || "Unknown",

    category: item.discipline?.trim() || "Uncategorized",

    phone: item.main_phone || "",

    latitude: hasCoordinates ? latitude : null,
    longitude: hasCoordinates ? longitude : null,

    hasCoordinates: Boolean(hasCoordinates),

    source: "NYC Department of Cultural Affairs"
  };
});

// Save cleaned dataset
const outputPath = path.join(
  __dirname,
  "../data/cultural-institutions-clean.json"
);

fs.writeFileSync(
  outputPath,
  JSON.stringify(cleanedData, null, 2)
);

// Print summary
const mappable = cleanedData.filter(
  item => item.hasCoordinates
).length;

console.log("DATA CLEANING COMPLETE");
console.log("----------------------");
console.log("Total organizations:", cleanedData.length);
console.log("Organizations with coordinates:", mappable);
console.log("Organizations without coordinates:", cleanedData.length - mappable);

console.log("Saved cleaned dataset:", outputPath);
