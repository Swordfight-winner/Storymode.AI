const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const webRoot = path.join(root, "www");

fs.mkdirSync(webRoot, { recursive: true });
for (const fileName of ["index.html", "styles.css", "app.js", "story-response.mjs"]) {
  fs.copyFileSync(path.join(root, fileName), path.join(webRoot, fileName));
}

console.log("Synced Storymode web assets to www/");
