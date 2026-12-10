
const fs = require("fs");
const path = require("path");

// Load the master dataset

const filePath = path.join(
    __dirname,
    "../data/cultural-institutions.json"
);

const data = JSON.parse(
    fs.readFileSync(filePath, "utf8")
);

// Count institutions in each category

const categories = {};

data.forEach(item => {

    const category = item.category || "Uncategorized";

    categories[category] =
        (categories[category] || 0) + 1;

});

// Sort categories by number of institutions

const sortedCategories = Object.entries(categories)
    .sort((a, b) => b[1] - a[1])
    .map(([category, count]) => ({
        Category: category,
        Institutions: count
    }));

// Display results

console.log("\nCULTURAL CATEGORY AUDIT");
console.log("-----------------------");

console.log("Total institutions:", data.length);
console.log("Total categories:", sortedCategories.length);

console.table(sortedCategories);
