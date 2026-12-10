
const fs = require("fs");
const path = require("path");

const filePath = path.join(
    __dirname,
    "../data/cultural-institutions-categorized.json"
);

const data = JSON.parse(
    fs.readFileSync(filePath, "utf8")
);

// Find potential museums

const museums = data.filter(item =>
    item.originalCategory === "Museum" ||
    item.name.toLowerCase().includes("museum")
);

// Sort alphabetically

museums.sort((a, b) =>
    a.name.localeCompare(b.name)
);

// Display museum names and existing categories

console.table(
    museums.map(item => ({
        Name: item.name,
        Category: item.category
    }))
);

console.log("Total potential museums:", museums.length);
