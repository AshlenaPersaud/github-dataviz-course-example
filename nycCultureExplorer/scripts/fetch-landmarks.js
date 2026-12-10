
const fs = require("fs");

const API_URL =
    "https://data.cityofnewyork.us/resource/buis-pvji.json?$limit=5000";

async function fetchLandmarks() {

    try {

        console.log("Fetching landmark data...");

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        fs.writeFileSync(
            "./data/nyc-landmarks.json",
            JSON.stringify(data, null, 2)
        );

        console.log("Landmark data downloaded successfully!");

        console.log("Total landmark records:", data.length);

        console.log("\nAvailable fields:");

        console.log(Object.keys(data[0]));

        console.log("\nFirst landmark record:");

        console.log(data[0]);

    } catch (error) {

        console.error("Error fetching landmarks:", error);

    }

}

fetchLandmarks();
