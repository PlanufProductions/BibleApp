import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const scanRoots = ["src", "public", "index.html", "package.json"];
const forbidden = [
  /<svg[\s>]/i,
  /<\/svg>/i,
  /data:image\/svg\+xml/i,
  /\.svg\b/i,
  /lucide-react/i,
  /heroicons/i,
  /react-icons/i,
  /fontawesome/i,
  /material-icons/i,
  /iconify/i
];
const failures = [];

function scanFile(filePath) {
  const text = fs.readFileSync(filePath, "utf8");
  for (const pattern of forbidden) {
    if (pattern.test(text)) {
      failures.push(`${path.relative(root, filePath)} matched ${pattern}`);
    }
  }
}

function walk(target) {
  const fullPath = path.join(root, target);
  if (!fs.existsSync(fullPath)) return;
  const stat = fs.statSync(fullPath);
  if (stat.isDirectory()) {
    for (const child of fs.readdirSync(fullPath)) {
      walk(path.join(target, child));
    }
    return;
  }
  scanFile(fullPath);
}

for (const target of scanRoots) {
  walk(target);
}

if (failures.length > 0) {
  console.error("No-SVG validation failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("No-SVG validation passed.");
