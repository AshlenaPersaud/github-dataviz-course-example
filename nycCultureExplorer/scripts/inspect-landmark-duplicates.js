
const fs = require("fs");

const data = JSON.parse(
    fs.readFileSync("./data/landmarks-clean.json", "utf8")
);

const groups = {};


// Group landmarks by ID

data.forEach(item => {

    if (!groups[item.id]) {

        groups[item.id] = [];

    }

    groups[item.id].push(item);

});


// Find repeated IDs

const duplicates = Object.values(groups).filter(
    group => group.length > 1
);


console.log("Duplicate ID groups:", duplicates.length);

console.log(
    "Records within duplicate groups:",
    duplicates.reduce(
        (total, group) => total + group.length, 0
    )
);


// Preview the first 10 duplicate groups

duplicates.slice(0, 10).forEach((group, index) => {

    console.log(`\nDuplicate group ${index + 1}:`);

    console.table(
        group.map(item => ({

            id: item.id,
            name: item.name,
            address: item.address,
            latitude: item.latitude,
            longitude: item.longitude,
            status: item.status

        }))
    );

});
