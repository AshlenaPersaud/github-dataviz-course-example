
const fs = require("fs");

const data = JSON.parse(
    fs.readFileSync(
        "./data/cultural-institutions-final.json",
        "utf8"
    )
);

function normalizeName(name) {

    return name.toLowerCase()
        .replace(/[^a-z0-9]/g, "");

}

const groups = new Map();

data.forEach(item => {

    const key = normalizeName(item.name);

    if (!groups.has(key)) {

        groups.set(key, []);

    }

    groups.get(key).push(item);

});

const duplicates = [...groups.values()].filter(
    group => group.length > 1
);

console.log("Total records:", data.length);

console.log("Duplicate name groups:", duplicates.length);

console.log("Records within duplicate groups:",
    duplicates.reduce(
        (total, group) => total + group.length, 0
    )
);

duplicates.forEach((group, index) => {

    console.log(`\nDuplicate group ${index + 1}:`);

    console.table(
        group.map(item => ({

            name: item.name,
            type: item.type,
            category: item.category,
            borough: item.borough,
            address: item.address,
            hasCoordinates: item.hasCoordinates

        }))
    );

});
