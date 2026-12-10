
const fs = require("fs");
const path = require("path");

// Load museum dataset
const inputPath = path.join(
  __dirname,
  "../data/nyc-museums.json"
);

const data = JSON.parse(
  fs.readFileSync(inputPath, "utf8")
);

// Standardize museum records
const cleanedMuseums = data.map((item, index) => {

  const coordinates = item.the_geom?.coordinates;

  const longitude = coordinates?.[0];
  const latitude = coordinates?.[1];

  const hasCoordinates =
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  return {
    id: `museum-${index + 1}`,

    name: item.name?.trim() || "Unnamed Museum",

    address: item.adress1?.trim() || "",

    address2: item.address2?.trim() || "",

    city: item.city?.trim() || "",

    state: "NY",

    postcode: item.zip
      ? String(item.zip).replace(/\.0$/, "")
      : "",

    borough: "Unknown",

    category: "Museum",

    phone: item.tel || "",

    website: item.url || "",

    latitude: hasCoordinates ? latitude : null,

    longitude: hasCoordinates ? longitude : null,

    hasCoordinates: Boolean(hasCoordinates),

    source: "NYC Open Data - Museum Locations"
  };
});

// Save standardized museum records
const outputPath = path.join(
  __dirname,
  "../data/museums-clean.json"
);

fs.writeFileSync(
  outputPath,
  JSON.stringify(cleanedMuseums, null, 2)
);

// Display results
const mappable = cleanedMuseums.filter(
  museum => museum.hasCoordinates
).length;

console.log("\nMUSEUM DATA CLEANING COMPLETE");
console.log("-----------------------------");

console.log("Total museums:", cleanedMuseums.length);
console.log("Museums with coordinates:", mappable);
console.log("Museums without coordinates:", cleanedMuseums.length - mappable);

console.log("Saved to:", outputPath);
