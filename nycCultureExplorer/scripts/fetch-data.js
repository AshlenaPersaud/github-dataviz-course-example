
const fs = require("fs/promises");
const path = require("path");

async function fetchCulturalData() {
  try {
    const url =
      "https://data.cityofnewyork.us/resource/u35m-9t32.json?$limit=50000";

    console.log("Fetching NYC cultural organizations...");

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();

    const filePath = path.join(
      __dirname,
      "../data/dcla-cultural-organizations.json"
    );

    await fs.writeFile(
      filePath,
      JSON.stringify(data, null, 2)
    );

    console.log(`Successfully collected ${data.length} organizations!`);
    console.log(`Data saved to: ${filePath}`);

  } catch (error) {
    console.error("Something went wrong:", error.message);
  }
}

fetchCulturalData();
