
const fs = require("fs");
const path = require("path");

// Load the master dataset

const inputPath = path.join(
    __dirname,
    "../data/cultural-institutions.json"
);

const data = JSON.parse(
    fs.readFileSync(inputPath, "utf8")
);

// Define our custom categories

const categoryMapping = {

    "Theater": "Performing Arts",
    "Music": "Performing Arts",
    "Dance": "Performing Arts",
    "Multi-Discipline, Performing": "Performing Arts",

    "Visual Arts": "Art & Design",
    "Architecture/Design": "Art & Design",
    "Photography": "Art & Design",
    "Crafts": "Art & Design",

    "Film/Video/Audio": "Film & Digital Media",
    "New Media": "Film & Digital Media",

    "Science": "Science & Technology",

    "Literature": "Literature & Humanities",
    "Humanities": "Literature & Humanities",

    "Botanical": "Nature & Environment",
    "Zoo": "Nature & Environment",

    "Folk Arts": "Culture & Community",

    "Multi-Discipl, Perf & Non-Perf": "Multidisciplinary",
    "Multi-Discipline, Non-Perform": "Multidisciplinary",

    "Museum": "General Museums",

    "Other": "Other & Uncategorized",
    "Uncategorized": "Other & Uncategorized"
};

// Assign categories while preserving original disciplines

const categorizedData = data.map(item => {

    const originalCategory = item.category;

    return {
        ...item,

        originalCategory: originalCategory,

        category:
            categoryMapping[originalCategory] ||
            "Other & Uncategorized"
    };

});

// Save the categorized dataset

const outputPath = path.join(
    __dirname,
    "../data/cultural-institutions-categorized.json"
);

fs.writeFileSync(
    outputPath,
    JSON.stringify(categorizedData, null, 2)
);

// Count institutions in each new category

const counts = {};

categorizedData.forEach(item => {
    counts[item.category] =
        (counts[item.category] || 0) + 1;
});

console.log("\nCATEGORIZATION COMPLETE");
console.log("-----------------------");
console.log("Total institutions:", categorizedData.length);

console.table(counts);

console.log("Saved to:", outputPath);
