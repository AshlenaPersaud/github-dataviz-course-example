const fs = require("fs");

const files = fs.readdirSync("./data")
    .filter(file => file.endsWith(".json"));

for (const file of files) {

    const data = JSON.parse(
        fs.readFileSync("./data/" + file, "utf8")
    );

    if (!Array.isArray(data)) {
        continue;
    }

    const urlFields = {};

    data.forEach(record => {

        Object.entries(record).forEach(([key, value]) => {

            const content = typeof value === "object"
                ? JSON.stringify(value)
                : String(value);

            if (/https?:\/\/|www\./i.test(content)) {

                if (!urlFields[key]) {

                    urlFields[key] = {
                        count: 0,
                        example: content
                    };

                }

                urlFields[key].count++;

            }

        });

    });

    console.log("\n==============================");
    console.log("FILE:", file);
    console.log("Total records:", data.length);
    console.log("URL fields:", urlFields);

}