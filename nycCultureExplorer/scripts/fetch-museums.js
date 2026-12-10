
const fs = require("fs/promises");
const path = require("path");

async function fetchMuseums() {
  try {
    const url =
      "https://data.cityofnewyork.us/resource/fn6f-htvy.json?$limit=5000";

    console.log("Fetching NYC museum locations...");

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();

    const filePath = path.join(
      __dirname,
      "../data/nyc-museums.json"
    );

    await fs.writeFile(
      filePath,
      JSON.stringify(data, null, 2)
    );

    console.log(`Successfully collected ${data.length} museums!`);
    console.log("Saved to:", filePath);

  } catch (error) {
    console.error("Something went wrong:", error.message);
  }
}

fetchMuseums();
