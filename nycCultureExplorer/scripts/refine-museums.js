
const fs = require("fs");
const path = require("path");

// Load categorized dataset

const inputPath = path.join(
    __dirname,
    "../data/cultural-institutions-categorized.json"
);

const data = JSON.parse(
    fs.readFileSync(inputPath, "utf8")
);

// Museum subject classification rules

const museumCategories = {

    "Science & Technology": [
        "American Museum of Natural History",
        "National Museum of Mathematics",
        "New York Hall of Science",
        "Rose Center for Earth and Space",
        "Hayden Planetarium",
        "Intrepid Museum",
        "Intrepid Sea-Air-Space Museum",
        "Sony Wonder Technology Lab",
        "Museum of Maritime Navigation and Communication"
    ],

    "Art & Design": [
        "Alice Austen House",
        "American Folk Art Museum",
        "Bronx Museum of the Arts",
        "Brooklyn Museum",
        "Center for Italian Modern Art",
        "Chelsea Art Museum",
        "Children's Museum of the Arts",
        "Cloisters",
        "Contemporary Art for America",
        "Cooper-Hewitt",
        "Dahesh Museum",
        "Dia Art Foundation",
        "Dia at the Hispanic Society",
        "Drawing Center",
        "El Museo del Barrio",
        "Frick Collection",
        "Godwin Ternbach Museum",
        "International Center of Photography",
        "Isamu Noguchi",
        "Jacques Marchais",
        "Jewish Museum",
        "Leslie-Lohman",
        "Metropolitan Museum of Art",
        "Museum of American Illustration",
        "Museum of Arts & Design",
        "Museum of Biblical Art",
        "Museum of Comic and Cartoon Art",
        "Museum of Contemporary African Diaspor",
        "Museum of Modern Art",
        "National Academy Museum",
        "National Academy of Design",
        "New Museum of Contemporary Art",
        "Nicholas Roerich Museum",
        "P.S. 1 Contemporary Art Center",
        "Poster House",
        "Queens Art Museum",
        "Queens Museum of Art",
        "Rubin Museum of Art",
        "School of Visual Arts Museum",
        "Skyscraper Museum",
        "Society of Illustrators",
        "Solomon R. Guggenheim",
        "Studio Museum in Harlem",
        "Sugar Hill Children's Museum",
        "The Museum at FIT",
        "Whitney Museum of American Art",
        "Yeshiva University Museum"
    ],

    "History & Heritage": [
        "American Immigration History Center",
        "Anne Frank Center",
        "Bartow-Pell",
        "Bowne House",
        "Bronx Historical Society",
        "Brooklyn Historical Society",
        "City Island Historical Society",
        "Mount Vernon Hotel Museum",
        "Colonial Farmhouse Restoration",
        "Coney Island Museum",
        "Conference House",
        "Dyckman Farmhouse",
        "East Village History Project",
        "Ellis Island Museum",
        "Fraunces Tavern",
        "City Reliquary",
        "Garibaldi-Meucci Museum",
        "Gracie Mansion",
        "Greater Ridgewood Historical Society",
        "Hall Of Fame For Great Americans",
        "Harbor Defense Museum",
        "Historic House Trust",
        "Holocaust Museum",
        "Hudson Waterfront Museum",
        "Jackie Robinson Museum",
        "Little Red Lighthouse",
        "John J. Harvey Fireboat",
        "Kehila Kedosha Janina",
        "King Manor",
        "Kingsland Homestead",
        "Kleinman Holocaust",
        "Lefferts Historic House",
        "Louis Armstrong House",
        "Tenement Museum",
        "Merchant's House Museum",
        "Morris-Jumel Mansion",
        "Museum at Eldridge Street",
        "Museum of American Finance",
        "Museum of Jewish Heritage",
        "Museum of the City of New York",
        "National Lighthouse Museum",
        "National September 11 Memorial",
        "New York City Fire Museum",
        "New York City Police Museum",
        "New York Historical Society",
        "New-York Historical Society",
        "New York Transit Museum",
        "Noble Maritime Collection",
        "Old Stone House",
        "Queens Historical Society",
        "Sandy Ground Historical Society",
        "Seaport Museum",
        "Seguine Mansion",
        "Theodore Roosevelt Birthplace",
        "Valentine-Varian House",
        "Van Cortlandt House Museum",
        "Voelker Orth Museum",
        "Waterfront Museum",
        "Wyckoff Farmhouse Museum",
        "Wyckoff House"
    ],

    "Culture & Community": [
        "American Sephardi Federation",
        "Cultural Museum Of African Art",
        "Italian American Museum",
        "Jewish Children's Museum",
        "Lee Young Hee Museum",
        "Museum for African Art",
        "Museum of Chinese in America",
        "Museum of Chinese in the Americas",
        "National Museum of the American Indian",
        "Ukrainian Museum"
    ],

    "Film & Digital Media": [
        "Museum of the Moving Image",
        "Museum of African American Cinema",
        "Paley Center"
    ],

    "Performing Arts": [
        "Jazz Museum",
        "Rose Museum at Carnegie Hall",
        "Theatre Museum",
        "Universal Hip Hop Museum",
        "Museum of Music & Entertainment"
    ],

    "Literature & Humanities": [
        "Morgan Library",
        "Leo Baeck Institute",
        "Schomburg Center",
        "YIVO Institute"
    ],

    "Nature & Environment": [
        "Climate Museum",
        "Queens County Farm Museum"
    ],

    "Multidisciplinary": [
        "Bronx Children's Museum",
        "Brooklyn Children's Museum",
        "Children's Museum of Manhattan",
        "Staten Island Children's Museum",
        "Staten Island Institute of Arts",
        "Staten Island Museum",
        "Museum of Food and Drink"
    ]

};

// Identify institution types

function getInstitutionType(item) {

    const name = item.name.toLowerCase();

    if (
        item.originalCategory === "Museum" ||
        /\bmuseum\b/.test(name) ||
        name.includes("planetarium") ||
        name.includes("new york hall of science")
    ) {
        return "Museum";
    }

    if (name.includes("gallery")) {
        return "Gallery";
    }

    if (
        name.includes("theater") ||
        name.includes("theatre")
    ) {
        return "Theater";
    }

    if (name.includes("library")) {
        return "Library";
    }

    if (name.includes("archive")) {
        return "Archive";
    }

    return "Cultural Organization";
}

// Refine the dataset

const refinedData = data.map(item => {

    let category = item.category;

    const type = getInstitutionType(item);

    const name = item.name.toLowerCase();

    // Match institution names against our rules

    for (const [newCategory, names] of
        Object.entries(museumCategories)) {

        const match = names.some(keyword =>
            name.includes(keyword.toLowerCase())
        );

        if (match) {
            category = newCategory;
            break;
        }
    }

    return {
        ...item,
        type: type,
        category: category
    };

});

// Save refined dataset

const outputPath = path.join(
    __dirname,
    "../data/cultural-institutions-refined.json"
);

fs.writeFileSync(
    outputPath,
    JSON.stringify(refinedData, null, 2)
);

// Count refined categories

const counts = {};

refinedData.forEach(item => {
    counts[item.category] =
        (counts[item.category] || 0) + 1;
});

console.log("\nMUSEUM CLASSIFICATION COMPLETE");
console.log("-------------------------------");

console.log("Total institutions:", refinedData.length);

console.table(counts);

// Test science museum classification

const scienceMuseums = refinedData.filter(item =>
    item.type === "Museum" &&
    item.category === "Science & Technology"
);

console.log("\nSCIENCE MUSEUMS:");

console.table(
    scienceMuseums.map(item => ({
        Name: item.name,
        Type: item.type,
        Category: item.category
    }))
);

console.log("Saved to:", outputPath);
