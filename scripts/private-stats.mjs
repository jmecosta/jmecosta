// Builds stats.svg with counts that include private repositories.
// Needs STATS_TOKEN (a personal access token stored as a repo secret).
import { writeFileSync } from "node:fs";

const token = process.env.STATS_TOKEN;
if (!token) {
  console.error("STATS_TOKEN is not set");
  process.exit(1);
}
const user = "jmecosta";
const headers = {
  Authorization: `Bearer ${token}`,
  Accept: "application/vnd.github+json",
  "User-Agent": "profile-stats"
};

async function count(query) {
  const url = `https://api.github.com/search/issues?q=${encodeURIComponent(query)}&per_page=1`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`search failed: ${res.status} ${await res.text()}`);
  return (await res.json()).total_count;
}

const prs = await count(`author:${user} type:pr`);
const issues = await count(`author:${user} type:issue`);
const mergedPrs = await count(`author:${user} type:pr is:merged`);
const fmt = (n) => n.toLocaleString("en-US");

const rows = [
  ["Pull requests authored", fmt(prs)],
  ["Pull requests merged", fmt(mergedPrs)],
  ["Issues authored", fmt(issues)]
];
const line = (label, value, y) =>
  `<text x="24" y="${y}" class="label">${label}</text><text x="380" y="${y}" class="value">${value}</text>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="150" viewBox="0 0 460 150">
  <style>
    .title { font: 600 18px Segoe UI, Arial, sans-serif; fill: #2f80ed; }
    .label { font: 14px Segoe UI, Arial, sans-serif; fill: #8b949e; }
    .value { font: 600 14px Segoe UI, Arial, sans-serif; fill: #c9d1d9; }
    .foot { font: 11px Segoe UI, Arial, sans-serif; fill: #6e7681; }
  </style>
  <rect x="0.5" y="0.5" width="459" height="149" rx="6" fill="#0d1117" stroke="#30363d"/>
  <text x="24" y="36" class="title">Private and public activity</text>
  ${rows.map(([l, v], i) => line(l, v, 66 + i * 24)).join("\n  ")}
  <text x="24" y="138" class="foot">Updated ${new Date().toISOString().slice(0, 10)} · includes private repositories</text>
</svg>
`;
writeFileSync("stats.svg", svg);
console.log({ prs, mergedPrs, issues });
