import { cpSync, mkdirSync } from "node:fs";

mkdirSync("dist", { recursive: true });
for (const file of [
  "assets/app.js", "index.html", "style.css", "fonts", "img",
  "Srinivas-Akella-Resume.pdf", "favicon.svg", "three.min.js", "three-license.txt"
]) {
  cpSync(file, "dist/" + file, { recursive: true });
}

