
// Store our cultural institutions

let institutions = [];

// Saved places storage

let savedPlaces = JSON.parse(
    localStorage.getItem("savedPlaces") || "[]"
);

let showingSaved = false;

// Collections storage

let collections = JSON.parse(
    localStorage.getItem("collections") || "[]"
);

let activeCollection = null;

// Cultural category colors

const categoryColors = {
    "Performing Arts": "#A82479",
    "Art & Design": "#6336B5",
    "Film & Digital Media": "#1B5EA8",
    "History & Heritage": "#B46B24",
    "Science & Technology": "#087F91",
    "Literature & Humanities": "#7852A0",
    "Nature & Environment": "#37834C",
    "Culture & Community": "#C15D76",
    "Multidisciplinary": "#5D69AD",
    "General Museums": "#927347",
    "Other & Uncategorized": "#8C7DA8"
};


// Initialize the NYC map

const map = new maplibregl.Map({
    container: "map",
    style: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
    center: [-73.96, 40.72],
    zoom: 10.5,
    minZoom: 9,
    maxZoom: 18
});

// Add map controls

map.addControl(
    new maplibregl.NavigationControl(),
    "top-right"
);

// Load cultural institution data



async function migrateSavedIDs() {

    const response = await fetch(
        "./data/institution-id-aliases.json"
    );

    if (!response.ok) {
        throw new Error("Could not load institution ID aliases");
    }

    const aliases = await response.json();

    // Update saved places

    savedPlaces = [...new Set(
        savedPlaces.map(id => aliases[id] || id)
    )];

    // Update collections

    collections = collections.map(collection => ({
        ...collection,
        places: [...new Set(
            collection.places.map(id => aliases[id] || id)
        )]
    }));

    // Save updated references

    localStorage.setItem(
        "savedPlaces",
        JSON.stringify(savedPlaces)
    );

    localStorage.setItem(
        "collections",
        JSON.stringify(collections)
    );

    updateSavedButton();

    renderCollections();

    console.log("Saved institution IDs updated successfully!");

}


async function loadInstitutions() {

    const response = await fetch(
        "./data/cultural-institutions-verified.json"
    );

    if (!response.ok) {

        throw new Error("Could not load institution data");

    }

    institutions = await response.json();

    await migrateSavedIDs();

    console.log("Institutions loaded:", institutions.length);

    return institutions;

}


// Convert institutions into GeoJSON

function createGeoJSON(data) {

    return {
        type: "FeatureCollection",

        features: data
            .filter(item => item.hasCoordinates)
            .map(item => ({
                type: "Feature",

                geometry: {
                    type: "Point",
                    coordinates: [
                        item.longitude,
                        item.latitude
                    ]
                },

                properties: {
                    id: item.id,
                    name: item.name,
                    category: item.category,
                    borough: item.borough,
                    address: item.address
                }
            }))
    };
}

// Display institutions when the map loads

map.on("load", async () => {

    try {

        await loadInstitutions();

        populateFilters();

        renderInstitutions(
            [...institutions].sort(
             (a, b) => a.name.localeCompare(b.name)
            )
            );

        map.addSource("institutions", {
            type: "geojson",
            data: createGeoJSON(institutions)
        });

        map.addLayer({
            id: "institution-points",
            type: "circle",
            source: "institutions",

            paint: {
                "circle-radius": 5,
                "circle-color": [
                                    "match",
                                    ["get", "category"],
                                    ...Object.entries(categoryColors).flat(),
                                    "#8C7DA8"
                                ],
                "circle-stroke-width": 1,
                "circle-stroke-color": "#FFFFFF",
                "circle-opacity": 0.85
            }
        });

        document.getElementById("results-count").textContent =
            `${institutions.length.toLocaleString()} institutions found`;

        console.log("Institution points added successfully!");

    } catch (error) {

        console.error(error);

        document.getElementById("results-count").textContent =
            "Unable to load institutions.";

    }
});

// Display institution information when a point is clicked

map.on("click", "institution-points", (event) => {

    const feature = event.features[0];

    const institution = institutions.find(
        item => item.id === feature.properties.id
    );

    if (!institution) return;

    const popupContent = document.createElement("div");
    popupContent.className = "map-popup";

    const heading = document.createElement("h3");
    heading.textContent = institution.name;
    popupContent.appendChild(heading);

    const details = [
        `Category: ${institution.category}`,
        `Type: ${institution.type || "Unknown"}`,
        `Discipline: ${institution.originalCategory}`,
        `Borough: ${institution.borough}`,
        `Address: ${institution.address || "Not available"}`,
        `Phone: ${institution.phone || "Not available"}`
    ];

    details.forEach(detail => {
        const paragraph = document.createElement("p");
        paragraph.textContent = detail;
        popupContent.appendChild(paragraph);
    });


// Google Maps directions link inside popup

const directionsLink = document.createElement("a");

directionsLink.className = "directions-link";

directionsLink.textContent = "➤ View on Google Maps ↗";

directionsLink.href = getDirectionsURL(institution);

directionsLink.target = "_blank";

directionsLink.rel = "noopener noreferrer";

directionsLink.addEventListener("click", event => {
    event.stopPropagation();
});

popupContent.appendChild(directionsLink);

addPopupActions(popupContent, institution);


    new maplibregl.Popup()
        .setLngLat(feature.geometry.coordinates)
        .setDOMContent(popupContent)
        .addTo(map);
});

// Change cursor when hovering over a point

map.on("mouseenter", "institution-points", () => {
    map.getCanvas().style.cursor = "pointer";
});

map.on("mouseleave", "institution-points", () => {
    map.getCanvas().style.cursor = "";
});

// Display institutions in the sidebar

function renderInstitutions(data) {

    const list = document.getElementById("institution-list");

    list.innerHTML = "";


if (data.length === 0) {

    const emptyMessage = document.createElement("div");

    emptyMessage.className = "empty-state";

    if (activeCollection) {

        emptyMessage.textContent =
            "No matching places in this collection. Try changing your filters or adding more institutions.";

    } else if (showingSaved) {

        emptyMessage.textContent =
            "No matching saved places. Try changing your filters or saving more institutions.";

    } else {

        emptyMessage.textContent =
            "No institutions match your search. Try another keyword or clear your filters.";

    }

    list.appendChild(emptyMessage);

    document.getElementById("results-count").textContent =
        "0 institutions found";

    return;
}


    const fragment = document.createDocumentFragment();

    data.forEach(institution => {

        const card = document.createElement("div");

        card.className = "institution-card";

        // Institution name

        const heading = document.createElement("h3");

        heading.textContent = institution.name;

        card.appendChild(heading);

        // Category badge

        const badge = document.createElement("span");

        badge.className = "category-badge";

        badge.textContent = institution.category;

        badge.style.backgroundColor =
            categoryColors[institution.category] || "#8C7DA8";

        card.appendChild(badge);

        // Original discipline

        const discipline = document.createElement("p");

        discipline.textContent =
            `Type: ${institution.type || "Unknown"}`;

        card.appendChild(discipline);

        // Borough

        const borough = document.createElement("p");

        borough.textContent = institution.borough;

        card.appendChild(borough);

        // Address

        const address = document.createElement("p");

        address.textContent =
            institution.address || "Address unavailable";

        card.appendChild(address);

        // Landmark public access warning

if (institution.type === "Landmark") {

    const accessWarning = document.createElement("p");

    accessWarning.className = "location-warning";

    accessWarning.textContent =
        "ⓘ Landmark — Public access not verified";

    card.appendChild(accessWarning);

}


if (!institution.hasCoordinates) {

    const warning = document.createElement("p");

    warning.className = "location-warning";

    warning.textContent = "ⓘ Map location unavailable";

    card.appendChild(warning);

}


        // Move the map when a card is clicked

        card.addEventListener("click", () => {

            
card.addEventListener("click", () => {

    if (institution.hasCoordinates) {

        const coordinates = [
            institution.longitude,
            institution.latitude
        ];

        map.flyTo({
            center: coordinates,
            zoom: 15,
            essential: false
        });

        // Close existing popups

        document.querySelectorAll(
            ".maplibregl-popup-close-button"
        ).forEach(button => button.click());

        // Open the selected institution popup

        const popupContent = document.createElement("div");

        popupContent.className = "map-popup";

        const heading = document.createElement("h3");

        heading.textContent = institution.name;

        popupContent.appendChild(heading);

        const details = [
            `Category: ${institution.category}`,
            `Type: ${institution.type}`,
            `Borough: ${institution.borough}`,
            `Address: ${institution.address || "Not available"}`,
            `Phone: ${institution.phone || "Not available"}`
        ];

        details.forEach(detail => {

            const paragraph = document.createElement("p");

            paragraph.textContent = detail;

            popupContent.appendChild(paragraph);

        });


// Google Maps directions link inside popup

const directionsLink = document.createElement("a");

directionsLink.className = "directions-link";

directionsLink.textContent = "➤ View on Google Maps ↗";

directionsLink.href = getDirectionsURL(institution);

directionsLink.target = "_blank";

directionsLink.rel = "noopener noreferrer";

directionsLink.addEventListener("click", event => {
    event.stopPropagation();
});


// Landmark public access warning

if (institution.isLandmark) {

    const accessWarning = document.createElement("p");

    accessWarning.className = "location-warning";

    accessWarning.textContent =
        "ⓘ Landmark — Public access not verified";

    popupContent.appendChild(accessWarning);

}

// Landmark public access warning

if (institution.isLandmark) {

    const accessWarning = document.createElement("p");

    accessWarning.className = "location-warning";

    accessWarning.textContent =
        "ⓘ Landmark — Public access not verified";

    popupContent.appendChild(accessWarning);

}

popupContent.appendChild(directionsLink);

addPopupActions(popupContent, institution);


        new maplibregl.Popup()
            .setLngLat(coordinates)
            .setDOMContent(popupContent)
            .addTo(map);

    }

});


        });



// Google Maps directions link

const directionsLink = document.createElement("a");

directionsLink.className = "directions-link";

directionsLink.textContent = "➤ View on Google Maps ↗";

directionsLink.href = getDirectionsURL(institution);

directionsLink.target = "_blank";

directionsLink.rel = "noopener noreferrer";

directionsLink.addEventListener("click", event => {

    event.stopPropagation();

});

card.appendChild(directionsLink);

// Visit Website link inside institution card

const websiteURL = getWebsiteURL(institution);

if (websiteURL) {

    const websiteLink = document.createElement("a");

    websiteLink.className = "website-link";

    websiteLink.textContent = new URL(websiteURL)
        .pathname.toLowerCase().endsWith(".pdf")
        ? "View Landmark Report (PDF) ↗"
        : "Visit Website ↗";

    websiteLink.href = websiteURL;

    websiteLink.target = "_blank";

    websiteLink.rel = "noopener noreferrer";

    websiteLink.addEventListener("click", event => {
        event.stopPropagation();
    });

    card.appendChild(websiteLink);

}


// Save institution button

const saveButton = document.createElement("button");

const isSaved = savedPlaces.includes(institution.id);

saveButton.className = "save-place-button";

saveButton.textContent =
    isSaved ? "♥ Saved" : "♡ Save Place";

if (isSaved) {
    saveButton.classList.add("is-saved");
}

saveButton.addEventListener("click", event => {

    event.stopPropagation();

    toggleSaved(institution.id);

});

card.appendChild(saveButton);


// Collection selection

if (collections.length > 0) {

    const collectionSelect = document.createElement("select");

    collectionSelect.className = "collection-select";

    const placeholder = document.createElement("option");

    placeholder.value = "";

    placeholder.textContent = "+ Add to Collection";

    collectionSelect.appendChild(placeholder);

    collections.forEach(collection => {

        const option = document.createElement("option");

        option.value = collection.id;

        const isAdded =
            collection.places.includes(institution.id);

        option.textContent = isAdded
            ? `Remove from ${collection.name}`
            : `Add to ${collection.name}`;

        collectionSelect.appendChild(option);

    });

    collectionSelect.addEventListener("click", event => {

        event.stopPropagation();

    });

    collectionSelect.addEventListener("change", event => {

        event.stopPropagation();

        if (collectionSelect.value) {

            toggleCollectionPlace(
                collectionSelect.value,
                institution.id
            );

        }

    });

    card.appendChild(collectionSelect);

}



        fragment.appendChild(card);

    });

    list.appendChild(fragment);

    document.getElementById("results-count").textContent =
        `${data.length.toLocaleString()} institutions found`;
}

// Populate category and borough filters

function populateFilters() {

    const categoryFilter =
        document.getElementById("category-filter");

    const boroughFilter =
        document.getElementById("borough-filter");

    // Get unique categories

    const categories = [
        ...new Set(institutions.map(item => item.category))
    ].sort();

    // Get unique boroughs

    const boroughs = [
        ...new Set(institutions.map(item => item.borough))
    ].sort();

    // Create category options

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);

    });

    // Create borough options

    boroughs.forEach(borough => {

        const option = document.createElement("option");

        option.value = borough;
        option.textContent = borough;

        boroughFilter.appendChild(option);

    });
}

// Search, filter and sort institutions
showingSaved = false;

updateSavedButton();

function filterInstitutions() {

    // Get the user's selections

    const search = document
        .getElementById("search")
        .value.toLowerCase().trim()
        .replace(/\bmuseums\b/g, "museum")
        .replace(/\bgalleries\b/g, "gallery")
        .replace(/\btheaters\b/g, "theater")
        .replace(/\blibraries\b/g, "library");

    const category = document
        .getElementById("category-filter").value;

    const borough = document
        .getElementById("borough-filter").value;

    const sort = document
        .getElementById("sort").value;

    // Filter institutions

    let filtered = institutions.filter(item => {

        const matchesSearch =
            item.name.toLowerCase().includes(search) ||
            item.category.toLowerCase().includes(search) ||
            (item.originalCategory || "").toLowerCase().includes(search) ||
            (item.type || "").toLowerCase().includes(search) ||
             item.address.toLowerCase().includes(search);

        const matchesCategory =
            category === "all" ||
            item.category === category;

        const matchesBorough =
            borough === "all" ||
            item.borough === borough;

        const matchesSaved =
    !showingSaved ||
    savedPlaces.includes(item.id);

        const selectedCollection = collections.find(
            collection => collection.id === activeCollection
        );

        const matchesCollection =
            !activeCollection ||
            (selectedCollection &&
            selectedCollection.places.includes(item.id));

        return matchesSearch &&
            matchesCategory &&
            matchesBorough &&
            matchesSaved &&
            matchesCollection;

    });

    // Sort institutions alphabetically

    filtered.sort((a, b) => {

        if (sort === "za") {
            return b.name.localeCompare(a.name);
        }

        return a.name.localeCompare(b.name);

    });

    // Update the sidebar

    renderInstitutions(filtered);

    // Update the map

    const source = map.getSource("institutions");

    if (source) {
        source.setData(createGeoJSON(filtered));
    }

}

// Listen for user interactions

document.getElementById("search")
    .addEventListener("input", filterInstitutions);

document.getElementById("category-filter")
    .addEventListener("change", filterInstitutions);

document.getElementById("borough-filter")
    .addEventListener("change", filterInstitutions);

document.getElementById("sort")
    .addEventListener("change", filterInstitutions);

    // Reset all search and filter selections


document.getElementById("clear-filters").addEventListener("click", () => {

    document.getElementById("search").value = "";

    document.getElementById("category-filter").value = "all";

    document.getElementById("borough-filter").value = "all";

    document.getElementById("sort").value = "az";

    showingSaved = false;

    activeCollection = null;

    renderCollections();

    updateSavedButton();

    filterInstitutions();


    // Close any open map popups

    document.querySelectorAll(
        ".maplibregl-popup-close-button"
    ).forEach(button => button.click());


    // Reset the map to its original view

    map.flyTo({

        center: [-73.96, 40.72],

        zoom: 10.5,

        bearing: 0,

        pitch: 0,

        duration: 1500

    });

});


    
// Save or remove an institution

function toggleSaved(id) {

    if (savedPlaces.includes(id)) {

        savedPlaces = savedPlaces.filter(
            savedId => savedId !== id
        );

    } else {

        savedPlaces.push(id);

    }

    // Store saved places in the browser

    localStorage.setItem(
        "savedPlaces",
        JSON.stringify(savedPlaces)
    );

    updateSavedButton();

    filterInstitutions();
}

// Update the saved places counter

function updateSavedButton() {

    document.getElementById("saved-button").textContent =
        showingSaved
            ? `Show All Places`
            : `Saved Places (${savedPlaces.length})`;

}


// Switch between all institutions and saved places

document.getElementById("saved-button")
    .addEventListener("click", () => {

        showingSaved = !showingSaved;

        activeCollection = null;

        renderCollections();

        document.getElementById("search").value = "";

        document.getElementById("category-filter").value = "all";

        document.getElementById("borough-filter").value = "all";

        updateSavedButton();

        filterInstitutions();

    });

updateSavedButton();


// Store collections

function saveCollections() {

    localStorage.setItem(
        "collections",
        JSON.stringify(collections)
    );

    renderCollections();
}


// Create a new collection

function createCollection() {

    const input = document.getElementById("collection-name");

    const name = input.value.trim();

    if (!name) {
        alert("Please enter a collection name.");
        return;
    }

    if (collections.some(collection =>
        collection.name.toLowerCase() === name.toLowerCase()
    )) {
        alert("This collection already exists.");
        return;
    }

    collections.push({
        id: Date.now().toString(),
        name: name,
        places: []
    });

    input.value = "";

    saveCollections();

    filterInstitutions();
}


// Display collections

function renderCollections() {

    const list = document.getElementById("collections-list");

    list.innerHTML = "";

    collections.forEach(collection => {

        const row = document.createElement("div");

        row.className = "collection-row";

        const viewButton = document.createElement("button");
        viewButton.type = "button";

        viewButton.textContent =
            `${collection.name} (${collection.places.length})`;

        viewButton.className = "collection-view";

        if (activeCollection === collection.id) {
            viewButton.classList.add("active");
        }

        viewButton.addEventListener("click", () => {

            
viewButton.addEventListener("click", event => {

    event.preventDefault();
    event.stopPropagation();

    // Select or deselect the collection

    if (activeCollection === collection.id) {
        activeCollection = null;
    } else {
        activeCollection = collection.id;
    }

    showingSaved = false;

    // Reset search and filters

    document.getElementById("search").value = "";
    document.getElementById("category-filter").value = "all";
    document.getElementById("borough-filter").value = "all";

    // Update the directory and map

    filterInstitutions();

    // Update the buttons

    updateSavedButton();
    renderCollections();

    console.log("Active collection:", activeCollection);

        });


        });

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "×";

        deleteButton.className = "collection-delete";

        deleteButton.title = "Delete collection";

        deleteButton.addEventListener("click", () => {

            if (!confirm(`Delete "${collection.name}"?`)) {
                return;
            }

            collections = collections.filter(
                item => item.id !== collection.id
            );

            if (activeCollection === collection.id) {
                activeCollection = null;
            }

            saveCollections();

            filterInstitutions();

        });

        row.appendChild(viewButton);

        row.appendChild(deleteButton);

        list.appendChild(row);

    });

    document.getElementById("collections-button").textContent =
        `My Collections (${collections.length})`;
}


// Add or remove an institution from a collection

function toggleCollectionPlace(collectionId, institutionId) {

    const collection = collections.find(
        item => item.id === collectionId
    );

    if (!collection) return;

    if (collection.places.includes(institutionId)) {

        collection.places = collection.places.filter(
            id => id !== institutionId
        );

    } else {

        collection.places.push(institutionId);

    }

    saveCollections();

    filterInstitutions();
}


// Open and close the collections panel

document.getElementById("collections-button")
    .addEventListener("click", () => {

        const panel =
            document.getElementById("collections-panel");

        panel.hidden = !panel.hidden;

    });


// Connect the create button

document.getElementById("create-collection")
    .addEventListener("click", createCollection);


renderCollections();


// Generate the map legend

function renderLegend() {

    const legend = document.getElementById("legend-content");

    legend.innerHTML = "";

    const categories = Object.keys(categoryColors).sort();

    categories.forEach(category => {

        const row = document.createElement("div");

        row.className = "legend-row";

        const dot = document.createElement("span");

        dot.className = "legend-dot";

        dot.style.backgroundColor = categoryColors[category];

        const label = document.createElement("span");

        label.textContent = category;

        row.appendChild(dot);

        row.appendChild(label);

        row.addEventListener("click", () => {

    const categoryFilter =
        document.getElementById("category-filter");

    if (categoryFilter.value === category) {

        categoryFilter.value = "all";

    } else {

        categoryFilter.value = category;

    }

    filterInstitutions();

});

        legend.appendChild(row);

    });

}

// Collapse or expand the legend

document.getElementById("legend-toggle")
    .addEventListener("click", () => {

        const content =
            document.getElementById("legend-content");

        const button =
            document.getElementById("legend-toggle");

        content.hidden = !content.hidden;

        button.textContent = content.hidden
            ? "Map Legend ▴"
            : "Map Legend ▾";

        button.setAttribute(
            "aria-expanded",
            String(!content.hidden)
        );

    });

renderLegend();

function getWebsiteURL(institution) {

    const links = [
        institution.website,
        institution.landmarkReport
    ];

    for (let link of links) {

        if (typeof link !== "string" || !link.trim()) {
            continue;
        }

        link = link.trim();

        if (!/^https?:\/\//i.test(link)) {
            link = "https://" + link;
        }

        try {

            const url = new URL(link);

            if (
                ["http:", "https:"].includes(url.protocol) &&
                url.hostname.includes(".")
            ) {
                return url.href;
            }

        } catch {
            continue;
        }

    }

    return null;

}

// Generate Google Maps directions URL


function getDirectionsURL(institution) {

    let destination;

    if (institution.isLandmark) {

        // Use coordinates for landmarks

        if (institution.hasCoordinates) {

            destination =
                `${institution.latitude},${institution.longitude}`;

        } else if (institution.address) {

            // Use the address if coordinates are unavailable

            destination = [
                institution.address,
                institution.borough !== "Unknown"
                    ? institution.borough
                    : "New York City",
                "NY",
                "USA"
            ].filter(Boolean).join(", ");

        } else {

            // Fallback to the landmark name

            destination = [
                institution.name,
                institution.borough,
                "New York",
                "USA"
            ].filter(Boolean).join(", ");

        }

    } else {

        // Preserve existing institution search method

        destination = [
            institution.name,
            institution.address,
            institution.city,
            institution.state,
            institution.postcode,
            "USA"
        ].filter(Boolean).join(", ");

    }

    return "https://www.google.com/maps/search/?api=1&query="
        + encodeURIComponent(destination);

}




// Saved Places and Collections inside map popups

function addPopupActions(popupContent, institution) {

    // Visit Website link

    const websiteURL = getWebsiteURL(institution);

    if (websiteURL) {

        const websiteLink = document.createElement("a");

        websiteLink.href = websiteURL;
        websiteLink.textContent = new URL(websiteURL)
                .pathname.toLowerCase().endsWith(".pdf")
                ? "View Landmark Report (PDF) ↗"
                : "Visit Website ↗";
        websiteLink.target = "_blank";
        websiteLink.rel = "noopener noreferrer";
        websiteLink.className = "website-link";

        websiteLink.addEventListener("click", event => {
            event.stopPropagation();
        });

        popupContent.appendChild(websiteLink);

    }

    // Save Place button

    const saveButton = document.createElement("button");

    saveButton.className = "save-place-button";

    function updatePopupSaveButton() {

        const isSaved = savedPlaces.includes(institution.id);

        saveButton.textContent = isSaved
            ? "♥ Saved"
            : "♡ Save Place";

        saveButton.classList.toggle("is-saved", isSaved);

    }

    updatePopupSaveButton();

    saveButton.addEventListener("click", event => {

        event.stopPropagation();

        toggleSaved(institution.id);

        updatePopupSaveButton();

    });

    popupContent.appendChild(saveButton);


    // Add to Collection dropdown

    if (collections.length > 0) {

        const collectionSelect = document.createElement("select");

        collectionSelect.className = "collection-select";

        function updateCollectionOptions() {

            collectionSelect.innerHTML = "";

            const placeholder = document.createElement("option");

            placeholder.value = "";
            placeholder.textContent = "+ Add to Collection";

            collectionSelect.appendChild(placeholder);

            collections.forEach(collection => {

                const option = document.createElement("option");

                option.value = collection.id;

                const isAdded =
                    collection.places.includes(institution.id);

                option.textContent = isAdded
                    ? `Remove from ${collection.name}`
                    : `Add to ${collection.name}`;

                collectionSelect.appendChild(option);

            });

        }

        updateCollectionOptions();

        collectionSelect.addEventListener("click", event => {

            event.stopPropagation();

        });

        collectionSelect.addEventListener("change", event => {

            event.stopPropagation();

            if (collectionSelect.value) {

                toggleCollectionPlace(
                    collectionSelect.value,
                    institution.id
                );

                updateCollectionOptions();

            }

        });

        popupContent.appendChild(collectionSelect);

    }

}

