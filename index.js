const path = require("path");

module.exports = {
    /** Tailwind preset — use in your tailwind.config.js presets array */
    tailwindPreset: require("./generated/tailwind.preset.js"),

    /** Absolute path to drydock.css — import in your app's entry point */
    cssPath: path.join(__dirname, "generated", "drydock.css"),
};