import fs from "node:fs";

// 1x1 transparent PNG placeholder. Replace with real branded icons later.
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
);
fs.mkdirSync("public/icons", { recursive: true });
fs.writeFileSync("public/icons/icon-192.png", png);
fs.writeFileSync("public/icons/icon-512.png", png);
console.log("icons written");
