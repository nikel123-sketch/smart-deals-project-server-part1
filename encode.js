// encode.js
const fs = require("fs");
const key = fs.readFileSync("./smart-deals-project-final-firebase-adminsdk-fbsvc-5cefc7b848.json", "utf8");
const base64 = Buffer.from(key).toString("base64");
console.log(base64);
