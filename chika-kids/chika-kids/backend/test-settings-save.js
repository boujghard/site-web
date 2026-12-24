require("dotenv").config();

const SiteSettings = require("./src/models/SiteSettings");

async function test() {

    try {

        console.log(
            "DATABASE_URL loaded:",
            !!process.env.DATABASE_URL
        );

        const current = await SiteSettings.get();

        console.log(
            "Current settings loaded:",
            !!current
        );

        const settings =
            current?.settings || {};

        settings.contact = {
            ...(settings.contact || {}),
            phone: "",
            email: ""
        };

        const result =
            await SiteSettings.save(settings);

        console.log("SAVE SUCCESS");
        console.log(result);

        process.exit(0);

    } catch (error) {

        console.error("SAVE ERROR:");
        console.error(error);

        process.exit(1);
    }
}

test();