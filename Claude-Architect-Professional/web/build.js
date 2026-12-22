// Genera index.html (examen móvil, autocontenido) desde "12 Practice Exam.md" y "13 Exam Answers.md".
// Uso: node build.js
const fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "..");
const exam = ["12 Practice Exam.md", "17 Practice Exam B.md"].flatMap(f => fs.readFileSync(path.join(root, f), "utf8").split(/\r?\n/));
const ans = fs.readFileSync(path.join(root, "13 Exam Answers.md"), "utf8");
const longExp = {};
for (const m of ans.matchAll(/^\*\*Q(\d+) — ([A-F](?:, [A-F])*)\.\*\* (.+)$/gm))
  longExp[+m[1]] = { a: m[2].split(", "), t: m[3] };
const qs = [], qstart = /^\*\*(\d+)\.\*\* \*\((D\d) · ([\d.]+)\)\* (.*)$/;
for (let i = 0; i < exam.length; ) {
  const m = exam[i].match(qstart);
  if (!m) { i++; continue; }
  const stem = [m[4]]; i++;
  while (!exam[i].startsWith("- A)")) stem.push(exam[i++]);
  const o = [];
  while (exam[i].startsWith("- ")) { const mo = exam[i++].match(/^- ([A-F])\) (.*)$/); o.push([mo[1], mo[2]]); }
  while (!exam[i].startsWith("> [!success]")) i++;
  i++; const sh = [];
  while (i < exam.length && exam[i].startsWith(">")) sh.push(exam[i++].slice(1).trim());
  const ma = sh.join(" ").match(/^\*\*([A-F](?:, [A-F])*)\.\*\* ?(.*)/);
  const n = +m[1];
  qs.push({ n, d: m[2], s: m[3], q: stem.join("\n").trim(), o, a: ma[1].split(", "), e: ma[2], L: longExp[n]?.t || "" });
}
if (new Set(qs.map(q => q.n)).size !== qs.length || qs.length < 70) throw new Error("preguntas: " + qs.length);
for (const q of qs) {
  if (longExp[q.n] && JSON.stringify(longExp[q.n].a) !== JSON.stringify(q.a)) throw new Error("clave distinta Q" + q.n);
  if (!q.a.every(c => q.o.some(x => x[0] === c))) throw new Error("opción inexistente Q" + q.n);
}
const difficulty = require("./difficulty.js"), level = {};
["easy", "medium", "hard"].forEach((k, i) => difficulty[k].forEach(n => {
  if (level[n]) throw new Error("dificultad repetida Q" + n);
  level[n] = i + 1;
}));
for (const q of qs) if (!(q.f = level[q.n])) throw new Error("sin dificultad Q" + q.n);
const tpl = fs.readFileSync(path.join(__dirname, "template.html"), "utf8");
const wiki = require("./wiki.js");
const safe = o => JSON.stringify(o).replace(/<\//g, "<\\/");
const out = tpl.replace("/*DATA*/[]", () => safe(qs)).replace("/*WIKI*/{}", () => safe({ start: wiki.start, modules: wiki.modules }));
fs.writeFileSync(path.join(__dirname, "index.html"), out);
console.log("OK", qs.length, "preguntas,", Math.round(out.length / 1024), "KB");
