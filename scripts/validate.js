// Checks site/problems.json before it can be deployed. Run: node scripts/validate.js
const fs = require("fs");
const WHO = ["human", "computer", "ai"];
const data = JSON.parse(fs.readFileSync(__dirname + "/../site/problems.json", "utf8"));
const errors = [];
if (!Array.isArray(data)) errors.push("problems.json must be an array");
const seen = new Set();
(data || []).forEach((p, i) => {
  const at = `entry ${i} (${p && p.title})`;
  const need = ["title", "field", "what", "by", "link"];
  need.forEach(k => { if (typeof p[k] !== "string" || !p[k].trim()) errors.push(`${at}: missing ${k}`); });
  if (!Number.isInteger(p.year) || p.year < 1 || p.year > new Date().getFullYear()) errors.push(`${at}: bad year`);
  if (!WHO.includes(p.who)) errors.push(`${at}: who must be one of ${WHO.join(", ")}`);
  if (p.posed != null && (!Number.isInteger(p.posed) || p.posed > p.year)) errors.push(`${at}: bad posed year`);
  if (typeof p.link === "string" && !/^https:\/\/[^\s"'<>]+$/.test(p.link)) errors.push(`${at}: link must be a plain https:// URL`);
  for (const k of Object.keys(p)) if (typeof p[k] === "string" && /<|>/.test(p[k])) errors.push(`${at}: ${k} must not contain < or >`);
  const key = (p.title || "").toLowerCase();
  if (seen.has(key)) errors.push(`${at}: duplicate title`); seen.add(key);
});
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`problems.json OK (${data.length} entries)`);
