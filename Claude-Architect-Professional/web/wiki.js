// Construye el contenido de la wiki a partir de las notas del vault (se recicla, no se reescribe).
const fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "..");
const rd = f => fs.readFileSync(path.join(root, f), "utf8").split(/\r?\n/);

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = s => esc(s)
  .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
  .replace(/\[\[([^\]]+)\]\]/g, (_, t) => t.replace(/^\d+ /, ""))
  .replace(/`([^`]+)`/g, "<code>$1</code>")
  .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
  .replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, "$1<i>$2</i>");

const FLOW = `<ol class="steps"><li><b>Irreversible?</b> → pre-execution human gate</li><li><b>Reversible but high stakes?</b> → constrain deterministically (allowlist, address on file) or gate</li><li><b>Reversible and low stakes?</b> → run and audit</li></ol>`;

function renderMd(lines) {
  const out = []; let i = 0;
  const isTable = l => /^\|.*\|\s*$/.test(l);
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim() || /^---+$/.test(l.trim()) || /^(Detail|Back):/.test(l)) { i++; continue; }
    if (/^```/.test(l)) {
      const lang = l.slice(3).trim(), body = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) body.push(lines[i++]); i++;
      out.push(lang === "mermaid" ? FLOW : `<pre><code>${esc(body.join("\n"))}</code></pre>`); continue;
    }
    if (isTable(l)) {
      const rows = []; while (i < lines.length && isTable(lines[i])) rows.push(lines[i++]);
      const cells = r => r.trim().replace(/^\||\|$/g, "").split("|").map(x => x.trim());
      const head = cells(rows[0]), body = rows.slice(2).map(cells);
      out.push(`<div class="tw"><table class="mt"><thead><tr>${head.map(h => `<th>${inline(h)}</th>`).join("")}</tr></thead><tbody>${body.map(r => `<tr>${r.map((c, j) => `<td data-label="${esc(head[j] || "")}">${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (/^>/.test(l)) {
      const q = []; while (i < lines.length && /^>/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ""));
      let kind = "note"; if (/^\[!(\w+)\]/.test(q[0])) { kind = RegExp.$1; q.shift(); }
      out.push(`<div class="co ${kind}">${renderMd(q)}</div>`); continue;
    }
    if (/^\s*(-|\d+\.) /.test(l)) {
      const ord = /^\s*\d+\./.test(l), items = [];
      while (i < lines.length && /^\s*(-|\d+\.) /.test(lines[i])) items.push(lines[i++].replace(/^\s*(-|\d+\.) /, ""));
      out.push(`<${ord ? "ol" : "ul"}>${items.map(x => `<li>${inline(x)}</li>`).join("")}</${ord ? "ol" : "ul"}>`); continue;
    }
    const p = []; while (i < lines.length && lines[i].trim() && !/^(```|>|\||\s*(-|\d+\.) |---)/.test(lines[i])) p.push(lines[i++]);
    if (!p.length) { i++; continue; }
    out.push(`<p>${inline(p.join(" "))}</p>`);
  }
  return out.join("");
}

// "## N. title" → { num, title, lines[] };  "### N.M title (x.y)" → sections
function splitH(lines, re) {
  const parts = []; let cur = null;
  for (const l of lines) { const m = l.match(re); if (m) { cur = { m, lines: [] }; parts.push(cur); } else if (cur) cur.lines.push(l); }
  return parts;
}
const prem = rd("15 Premium Cheat Sheet.md");
const H2 = splitH(prem, /^## (\d+)\. (.+)$/);
const byNum = n => H2.find(x => x.m[1] == n);

// Trap tables del 10 Cheat Sheet
const cheat = rd("10 Cheat Sheet.md");
const traps = {}; let cd = null;
for (const l of cheat) {
  const h = l.match(/^\| \*\*(D\d) · /);
  if (h) { cd = h[1]; traps[cd] = []; continue; }
  if (cd && /^\|/.test(l) && !/^\|---/.test(l)) traps[cd].push(l); else if (cd && !/^\|/.test(l)) cd = null;
}
// Flashcards por dominio
const fc = rd("11 Flashcards.md"), cards = {}; let fd = null;
for (const l of fc) {
  const h = l.match(/^## (D\d) · /); if (h) { fd = h[1]; cards[fd] = []; continue; }
  if (/^## /.test(l)) { fd = null; continue; }
  if (fd && l.includes("::")) { const [q, a] = l.split("::"); cards[fd].push([q.trim(), a.trim()]); }
}

const META = { D1: [4, 18, 11], D2: [5, 13, 8], D3: [6, 21, 13], D4: [7, 17, 10], D5: [8, 16, 10], D6: [9, 7, 4], D7: [10, 8, 5] };
const modules = {};
for (const [d, [sec, w, it]] of Object.entries(META)) {
  const H = byNum(sec);
  const subs = splitH(H.lines, /^### (\d+\.\d+) (.+?)(?: \((\d\.\d)\))?(?: 🔥)?$/);
  const sections = subs.map(s => {
    const body = s.lines.filter(l => !/^⚠️ \*\*Traps:\*\*/.test(l));
    return { h: s.m[2].replace(/ 🔥$/, ""), skill: s.m[3] || "", hot: /🔥/.test(s.m[0]), html: renderMd(body) };
  });
  const tl = traps[d] || [];
  const trapHtml = tl.length ? renderMd(["| Trap | Truth |", "|---|---|", ...tl]) : "";
  modules[d] = { w, it, sections, traps: trapHtml, cards: cards[d] || [] };
}

const startSecs = [
  ["Exam at a glance", 1], ["The 15 golden rules", 2], ["Question-stem signal → likely answer", 3],
  ["What the 3 official samples teach", 12], ["How to eliminate distractors", 13], ["Reading the artifacts", 14]
].map(([h, n]) => {
  let lines = byNum(n).lines;
  if (n === 1) { // solo la tabla de hechos + mindset (sin la tabla de items por dominio)
    const cut = lines.findIndex(l => /^\*\*Expected scored items/.test(l)); lines = lines.slice(0, cut);
  }
  if (n === 13) lines = lines.filter(l => !/^Full catalog:/.test(l));
  if (n === 14) lines = lines.filter(l => !/^The guide says/.test(l));
  return { h, skill: "", html: renderMd(lines) };
});

module.exports = { modules, start: startSecs, examCards: cards };
if (require.main === module) {
  const w = module.exports; const size = JSON.stringify(w).length;
  console.log("wiki OK", Object.keys(w.modules).map(d => `${d}:${w.modules[d].sections.length}s/${w.modules[d].cards.length}c`).join(" "), "start:", w.start.length, Math.round(size / 1024) + "KB");
}
