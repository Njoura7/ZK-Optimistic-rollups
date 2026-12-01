/* Thesis defence deck generator — 20 slides, 16:9, dark systems theme. */
const pptxgen = require("pptxgenjs");
const path = require("path");

const pptx = new pptxgen();
pptx.defineLayout({ name: "WIDE", width: 13.333, height: 7.5 });
pptx.layout = "WIDE";
pptx.author = "Anas Mohamed Aziz Najjar";
pptx.company = "Eötvös Loránd University";
pptx.subject = "MSc thesis defence: A Comparative Testing Framework for Blockchain Layer 2 Scaling Solutions";
pptx.title = "Comparing ZK and Optimistic Rollups";
pptx.lang = "en-GB";
pptx.theme = { headFontFace: "Segoe UI", bodyFontFace: "Segoe UI", lang: "en-GB" };

const W = 13.333;
const C = {
  bg: "070B16",
  bg2: "0B1220",
  card: "0F1829",
  card2: "111D33",
  border: "1E2B45",
  grid: "0A1220",
  text: "F4F6FB",
  muted: "9AA6C3",
  dim: "6F7C99",
  orange: "F2994A",
  orangeSoft: "3A2416",
  blue: "7DA7FF",
  blueSoft: "142542",
  teal: "6BE3C0",
  red: "E06C75",
  white: "FFFFFF",
};
const FONT = "Segoe UI";
const MONO = "Consolas";
const S = pptx.ShapeType;
const IMG = path.join(__dirname, "..", "ths", "images").replace(/\\/g, "/");

function addBg(slide, opts = {}) {
  slide.background = { color: C.bg };
  const grid = opts.grid !== false;
  if (grid) {
    for (let x = 0; x <= W + 0.01; x += 0.6667) {
      slide.addShape(S.line, { x, y: 0, w: 0, h: 7.5, line: { color: C.grid, width: 0.5 } });
    }
    for (let y = 0; y <= 7.51; y += 0.625) {
      slide.addShape(S.line, { x: 0, y, w: W, h: 0, line: { color: C.grid, width: 0.5 } });
    }
  }
  slide.addShape(S.ellipse, {
    x: 10.5, y: -3.25, w: 6.4, h: 6.4,
    fill: { color: C.bg, transparency: 100 },
    line: { color: "101B30", width: 1 },
  });
}

function txt(slide, text, o = {}) {
  slide.addText(text, Object.assign({
    x: 0, y: 0, w: 2, h: 0.3,
    fontFace: FONT, fontSize: 12, color: C.text,
    margin: 0, valign: "top", breakLine: false,
  }, o));
}

function card(slide, x, y, w, h, o = {}) {
  slide.addShape(S.roundRect, {
    x, y, w, h, rectRadius: o.radius === undefined ? 0.06 : o.radius,
    fill: { color: o.fill || C.card },
    line: { color: o.line || C.border, width: o.lineWidth === undefined ? 0.75 : o.lineWidth },
  });
}

function chip(slide, x, y, w, h, label, o = {}) {
  slide.addShape(S.roundRect, {
    x, y, w, h, rectRadius: 0.5,
    fill: { color: o.fill || C.card2 },
    line: { color: o.line || C.border, width: 0.75 },
  });
  txt(slide, label, {
    x: x + 0.08, y, w: w - 0.16, h,
    fontSize: o.fontSize || 8.5, bold: o.bold !== false,
    color: o.color || C.muted, align: o.align || "center", valign: "middle",
    charSpacing: o.charSpacing === undefined ? 1.2 : o.charSpacing,
  });
}

function header(slide, eyebrow, title, sub, o = {}) {
  slide.addShape(S.rect, { x: 0.55, y: 0.73, w: 0.055, h: 0.6, fill: { color: o.accent || C.orange }, line: { color: o.accent || C.orange } });
  txt(slide, eyebrow, {
    x: 0.78, y: 0.44, w: 10.6, h: 0.22,
    fontSize: 9.5, bold: true, color: o.accent || C.orange, charSpacing: 2.1,
  });
  txt(slide, title, {
    x: 0.78, y: 0.7, w: 11.8, h: 0.62,
    fontSize: 30, bold: true, color: C.text, valign: "middle",
  });
  if (sub) {
    txt(slide, sub, {
      x: 0.78, y: 1.37, w: 11.55, h: 0.5,
      fontSize: 12.5, color: C.muted, lineSpacingMultiple: 1.05,
    });
  }
}

function footer(slide, n) {
  slide.addShape(S.line, { x: 0.75, y: 7.06, w: 11.83, h: 0, line: { color: "18233A", width: 0.75 } });
  slide.addShape(S.rect, { x: 0.75, y: 7.15, w: 0.09, h: 0.09, fill: { color: C.orange }, line: { color: C.orange } });
  txt(slide, "A Comparative Testing Framework for Blockchain Layer 2 Scaling", {
    x: 0.96, y: 7.1, w: 8.6, h: 0.2, fontSize: 7.5, color: C.dim, charSpacing: 0.4,
  });
  txt(slide, String(n).padStart(2, "0") + " / 20", {
    x: 11.55, y: 7.1, w: 1.03, h: 0.2, fontSize: 7.5, color: C.dim, align: "right",
  });
}

function notes(slide, text) {
  slide.addNotes(text);
}

function arrow(slide, x, y, w, h, o = {}) {
  slide.addShape(S.line, {
    x, y, w, h,
    flipV: !!o.flipV, flipH: !!o.flipH,
    line: { color: o.color || C.dim, width: o.width || 1.1, endArrowType: "triangle" },
  });
}

function pillDot(slide, x, y, color) {
  slide.addShape(S.ellipse, { x, y, w: 0.08, h: 0.08, fill: { color }, line: { color } });
}

function bullets(slide, items, x, y, w, o = {}) {
  let cy = y;
  const gap = o.gap || 0.62;
  for (const it of items) {
    slide.addShape(S.rect, { x, y: cy + 0.12, w: 0.18, h: 0.025, fill: { color: o.accent || C.orange }, line: { color: o.accent || C.orange } });
    txt(slide, it.t, {
      x: x + 0.3, y: cy, w: w - 0.3, h: it.sub ? 0.26 : 0.38,
      fontSize: o.fontSize || 12, bold: !!it.bold, color: it.color || C.text,
    });
    if (it.sub) {
      txt(slide, it.sub, {
        x: x + 0.3, y: cy + 0.24, w: w - 0.3, h: 0.34,
        fontSize: o.subSize || 10.5, color: it.subColor || C.muted,
      });
    }
    cy += gap;
  }
  return cy;
}

/* ---------------------------------------------------------------- 01 title */
{
  const s = pptx.addSlide();
  addBg(s);
  s.addShape(S.rect, { x: 0.75, y: 1.08, w: 1.15, h: 0.055, fill: { color: C.orange }, line: { color: C.orange } });
  txt(s, "MSC THESIS DEFENCE  ·  EÖTVÖS LORÁND UNIVERSITY", {
    x: 0.75, y: 0.8, w: 8.6, h: 0.25, fontSize: 10, bold: true, color: C.orange, charSpacing: 2.4,
  });
  txt(s, "Comparing ZK and\nOptimistic Rollups", {
    x: 0.75, y: 1.55, w: 8.8, h: 1.65,
    fontSize: 42, bold: true, color: C.text, lineSpacingMultiple: 0.95,
  });
  txt(s, "A reproducible testing framework for finality, failure and recovery", {
    x: 0.75, y: 3.3, w: 8.4, h: 0.8, fontSize: 17, color: C.muted, lineSpacingMultiple: 1.1,
  });
  txt(s, "Anas Mohamed Aziz Najjar", {
    x: 0.75, y: 4.55, w: 7, h: 0.3, fontSize: 14, bold: true, color: C.text,
  });
  txt(s, "Supervisor: Dr. Zsók Viktória  ·  Lecturer, PhD", {
    x: 0.75, y: 4.95, w: 7.6, h: 0.25, fontSize: 11, color: C.muted,
  });
  txt(s, "Department of Programming Languages and Compilers  ·  Faculty of Informatics", {
    x: 0.75, y: 5.27, w: 8.2, h: 0.25, fontSize: 10.5, color: C.dim,
  });
  txt(s, "2026", {
    x: 0.75, y: 5.6, w: 2, h: 0.25, fontSize: 10.5, color: C.dim, charSpacing: 1.5,
  });

  const mx = 9.95, mw = 2.85;
  card(s, mx, 1.4, mw, 0.8, { line: C.border });
  txt(s, "Batch", { x: mx + 0.2, y: 1.5, w: mw - 0.4, h: 0.25, fontSize: 12.5, bold: true });
  txt(s, "ordered transactions", { x: mx + 0.2, y: 1.77, w: mw - 0.4, h: 0.22, fontSize: 9, color: C.muted });
  arrow(s, mx + mw / 2, 2.2, 0, 0.18, { color: C.dim, width: 1 });
  card(s, mx, 2.38, mw, 0.8, { line: C.border });
  txt(s, "Commitment", { x: mx + 0.2, y: 2.48, w: mw - 0.4, h: 0.25, fontSize: 12.5, bold: true });
  txt(s, "the same bytes32", { x: mx + 0.2, y: 2.75, w: mw - 0.4, h: 0.22, fontSize: 9, color: C.muted });

  arrow(s, mx + mw / 2, 3.18, 0, 0.16, { color: C.dim, width: 1 });
  card(s, mx, 3.34, 1.32, 0.68, { line: C.blue });
  txt(s, "Proof", { x: mx, y: 3.47, w: 1.32, h: 0.22, fontSize: 11, bold: true, color: C.blue, align: "center" });
  txt(s, "ZK", { x: mx, y: 3.68, w: 1.32, h: 0.2, fontSize: 8, color: C.dim, align: "center" });
  card(s, mx + 1.53, 3.34, 1.32, 0.68, { line: C.orange });
  txt(s, "Window", { x: mx + 1.53, y: 3.47, w: 1.32, h: 0.22, fontSize: 11, bold: true, color: C.orange, align: "center" });
  txt(s, "Optimistic", { x: mx + 1.53, y: 3.68, w: 1.32, h: 0.2, fontSize: 8, color: C.dim, align: "center" });

  arrow(s, mx + 0.66, 4.02, 0, 0.16, { color: C.dim, width: 1 });
  arrow(s, mx + 2.19, 4.02, 0, 0.16, { color: C.dim, width: 1 });
  card(s, mx, 4.18, mw, 0.8, { line: C.border });
  txt(s, "Final on L1", { x: mx + 0.2, y: 4.28, w: mw - 0.4, h: 0.25, fontSize: 12.5, bold: true });
  txt(s, "two rules, one shared node", { x: mx + 0.2, y: 4.55, w: mw - 0.4, h: 0.22, fontSize: 9, color: C.muted });
  txt(s, "The architecture is the variable.", {
    x: mx, y: 5.3, w: mw, h: 0.3, fontSize: 9.5, color: C.orange, align: "center", italic: true,
  });
  notes(s, "Good morning. This thesis asks a narrow question: when both rollup families run on the same Layer 1 node, under the same load and the same failures, what actually differs? The deck follows the thesis: the problem, the framework, the results, and the limits.");
}

/* ---------------------------------------------------------------- 02 roadmap */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "OVERVIEW", "Four questions, one testbed", "The talk follows the thesis: why rollups, what we built, what we measured, and what it means.");
  const items = [
    ["01", "The problem", "Layer 1 is slow by design. Rollups move execution off-chain."],
    ["02", "The gap", "Failure behaviour is less measured than normal-case speed."],
    ["03", "The framework", "Two rollups, one L1, one command, one test suite."],
    ["04", "The findings", "Finality is a rule; crash loss follows the batch threshold."],
  ];
  const w = 2.78, gap = 0.24;
  items.forEach((it, i) => {
    const x = 0.75 + i * (w + gap);
    card(s, x, 2.05, w, 3.55, { fill: i === 2 ? C.card2 : C.card, line: i === 2 ? C.orange : C.border });
    txt(s, it[0], { x: x + 0.24, y: 2.28, w: 1, h: 0.35, fontSize: 20, bold: true, color: i === 2 ? C.orange : C.dim });
    txt(s, it[1], { x: x + 0.24, y: 2.85, w: w - 0.48, h: 0.65, fontSize: 15, bold: true, color: C.text, lineSpacingMultiple: 1.0 });
    txt(s, it[2], { x: x + 0.24, y: 3.55, w: w - 0.48, h: 1.65, fontSize: 11.5, color: C.muted, lineSpacingMultiple: 1.15 });
    s.addShape(S.line, { x: x + 0.24, y: 5.2, w: w - 0.48, h: 0, line: { color: C.border, width: 0.75 } });
  });
  txt(s, "Same conditions. Same commitment. The architecture is the only variable.", {
    x: 0.75, y: 6.15, w: 11.8, h: 0.4, fontSize: 15, color: C.orange, italic: true,
  });
  notes(s, "The structure is deliberate. First the problem and the research questions. Then the framework, because the design choices explain what the numbers can and cannot mean. The last part separates findings from claims we do not make.");
}

/* ---------------------------------------------------------------- 03 problem */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "01 · THE PROBLEM", "Blockchains are slow by design", "Every node checks every transaction. Layer 2 moves execution off-chain and posts a commitment back to Layer 1.");
  const stats = [
    ["~7", "tx/s", "Bitcoin", C.blue],
    ["~15", "tx/s", "Ethereum", C.blue],
    ["thousands", "tx/s", "traditional payment networks", C.orange],
  ];
  stats.forEach((st, i) => {
    const y = 2.15 + i * 1.22;
    txt(s, st[0], { x: 0.75, y, w: 3.3, h: 0.55, fontSize: 31, bold: true, color: st[3] });
    txt(s, st[1], { x: 0.78, y: y + 0.5, w: 2.2, h: 0.22, fontSize: 10, color: C.dim, charSpacing: 1.2 });
    txt(s, st[2], { x: 3.35, y: y + 0.17, w: 3.0, h: 0.5, fontSize: 12, color: C.muted });
  });
  txt(s, "Throughput figures: Croman et al. (2016), cited in Chapter 1.", {
    x: 0.75, y: 6.1, w: 5.5, h: 0.25, fontSize: 8.5, color: C.dim,
  });

  // L1 card
  card(s, 6.85, 1.95, 5.75, 1.45, { fill: C.card2, line: C.border });
  txt(s, "LAYER 1  ·  ETHEREUM", { x: 7.1, y: 2.12, w: 4.2, h: 0.22, fontSize: 9, bold: true, color: C.muted, charSpacing: 1.8 });
  txt(s, "consensus + data availability", { x: 7.1, y: 2.38, w: 4.4, h: 0.22, fontSize: 10.5, color: C.dim });
  for (let i = 0; i < 5; i++) {
    s.addShape(S.roundRect, { x: 7.15 + i * 0.43, y: 2.85, w: 0.33, h: 0.28, rectRadius: 0.1, fill: { color: C.blueSoft }, line: { color: C.blue, width: 0.75 } });
  }
  // batch card
  card(s, 7.55, 4.35, 4.4, 1.55, { fill: C.card2, line: C.border });
  txt(s, "ONE BATCH", { x: 7.78, y: 4.5, w: 2.2, h: 0.2, fontSize: 8.5, bold: true, color: C.orange, charSpacing: 1.8 });
  for (let i = 0; i < 8; i++) {
    s.addShape(S.roundRect, { x: 7.8 + i * 0.42, y: 4.88, w: 0.3, h: 0.3, rectRadius: 0.08, fill: { color: C.orangeSoft }, line: { color: C.orange, width: 0.6 } });
  }
  txt(s, "one commitment back to L1", { x: 7.78, y: 5.35, w: 3.8, h: 0.22, fontSize: 9.5, color: C.muted });
  arrow(s, 9.72, 4.1, 0, 0.2, { color: C.orange, width: 1.4 });
  txt(s, "commitment", { x: 9.9, y: 4.02, w: 1.6, h: 0.2, fontSize: 8.5, color: C.orange, italic: true });
  txt(s, "Execution moves off-chain. The commitment stays on-chain.", {
    x: 6.85, y: 6.1, w: 5.7, h: 0.3, fontSize: 10.5, color: C.muted, italic: true,
  });
  notes(s, "The throughput limit is structural: every node re-executes every transaction. A rollup keeps that security model but moves execution to a sequencer, which posts one commitment for a whole batch. The rest of the talk is about the two ways to make that commitment trustworthy.");
}

/* ---------------------------------------------------------------- 04 two designs */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "01 · THE PROBLEM", "Two ways to trust a batch", "Both rollups post a commitment. They differ in what Layer 1 needs before the batch is final.");
  const panels = [
    {
      x: 0.75, accent: C.blue, soft: C.blueSoft, title: "ZK ROLLUP", sub: "validity proof",
      rows: [
        ["AT SUBMISSION", "A validity proof travels with the batch."],
        ["FINAL WHEN", "The proof is accepted, then a short L1 delay passes."],
        ["SECURITY RESTS ON", "Proof soundness: a wrong transition cannot be proved."],
      ],
    },
    {
      x: 6.83, accent: C.orange, soft: C.orangeSoft, title: "OPTIMISTIC ROLLUP", sub: "challenge window",
      rows: [
        ["AT SUBMISSION", "Only the commitment is posted."],
        ["FINAL WHEN", "The challenge window closes without a dispute."],
        ["SECURITY RESTS ON", "At least one honest watcher submits a fraud proof."],
      ],
    },
  ];
  panels.forEach((p) => {
    card(s, p.x, 2.0, 5.75, 4.1, { line: p.accent });
    s.addShape(S.roundRect, { x: p.x + 0.3, y: 2.28, w: 2.15, h: 0.36, rectRadius: 0.5, fill: { color: p.soft }, line: { color: p.accent, width: 0.75 } });
    txt(s, p.title, { x: p.x + 0.42, y: 2.3, w: 2.0, h: 0.3, fontSize: 10.5, bold: true, color: p.accent, charSpacing: 1.4, valign: "middle" });
    txt(s, p.sub, { x: p.x + 2.55, y: 2.3, w: 2.9, h: 0.3, fontSize: 10, color: C.muted, italic: true, valign: "middle" });
    if (p.accent === C.blue) {
      s.addShape(S.hexagon, { x: p.x + 4.75, y: 2.18, w: 0.62, h: 0.62, fill: { color: p.soft }, line: { color: p.accent, width: 1 } });
      txt(s, "P", { x: p.x + 4.75, y: 2.3, w: 0.62, h: 0.35, fontSize: 11, bold: true, color: p.accent, align: "center" });
    } else {
      s.addShape(S.ellipse, { x: p.x + 4.78, y: 2.18, w: 0.62, h: 0.62, fill: { color: p.soft }, line: { color: p.accent, width: 1 } });
      txt(s, "W", { x: p.x + 4.78, y: 2.3, w: 0.62, h: 0.35, fontSize: 11, bold: true, color: p.accent, align: "center" });
    }
    p.rows.forEach((r, i) => {
      const y = 3.05 + i * 0.93;
      txt(s, r[0], { x: p.x + 0.3, y, w: 3.6, h: 0.2, fontSize: 8.5, bold: true, color: p.accent, charSpacing: 1.5 });
      txt(s, r[1], { x: p.x + 0.3, y: y + 0.23, w: 5.15, h: 0.52, fontSize: 11.5, color: C.text, lineSpacingMultiple: 1.05 });
      if (i < 2) s.addShape(S.line, { x: p.x + 0.3, y: y + 0.82, w: 5.15, h: 0, line: { color: C.border, width: 0.5 } });
    });
  });
  txt(s, "Same goal, different trust mechanism — and a very different wait.", {
    x: 0.75, y: 6.35, w: 11.8, h: 0.35, fontSize: 12, color: C.orange, align: "center", italic: true,
  });
  notes(s, "This is the whole design difference in one slide. ZK brings a proof to Layer 1 and can decide immediately after a short delay. Optimistic brings only a commitment and waits for a window in which someone may dispute it. Everything that follows is a consequence of that difference, plus configuration.");
}

/* ---------------------------------------------------------------- 05 gap */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "01 · THE PROBLEM", "Normal operation is studied. Failure is not.", "Published work covers security proofs, throughput and cost. Less work compares the two families side by side when things go wrong.");
  txt(s, "WELL COVERED", { x: 0.75, y: 2.0, w: 4.5, h: 0.22, fontSize: 8.5, bold: true, color: C.dim, charSpacing: 1.8 });
  const covered = ["Throughput", "Latency", "Cost"];
  covered.forEach((t, i) => {
    const y = 2.35 + i * 0.82;
    card(s, 0.75, y, 4.75, 0.62, { fill: C.card });
    pillDot(s, 1.0, y + 0.27, C.teal);
    txt(s, t, { x: 1.25, y: y + 0.15, w: 3.8, h: 0.3, fontSize: 12.5, color: C.muted });
  });
  s.addShape(S.rightArrow, { x: 6.0, y: 3.3, w: 0.62, h: 0.5, fill: { color: C.dim }, line: { color: C.dim } });
  card(s, 7.05, 1.95, 5.53, 2.65, { fill: C.orangeSoft, line: C.orange });
  txt(s, "LESS MEASURED", { x: 7.35, y: 2.18, w: 4.5, h: 0.22, fontSize: 8.5, bold: true, color: C.orange, charSpacing: 1.8 });
  txt(s, "Failure behaviour", { x: 7.35, y: 2.52, w: 4.7, h: 0.55, fontSize: 25, bold: true, color: C.text });
  txt(s, "sequencer crash  ·  invalid state  ·  recovery", { x: 7.35, y: 3.18, w: 4.8, h: 0.3, fontSize: 11, color: C.muted });
  txt(s, "Same conditions, same workload, same L1.", { x: 7.35, y: 3.62, w: 4.8, h: 0.3, fontSize: 10, color: C.orange, italic: true });
  card(s, 0.75, 5.0, 11.83, 1.25, { fill: C.card, line: C.border });
  txt(s, "“We did not find published work that measures ZK and Optimistic behaviour side by side in these conditions with a reproducible setup.”", {
    x: 1.05, y: 5.18, w: 11.2, h: 0.55, fontSize: 13, italic: true, color: C.text, lineSpacingMultiple: 1.05,
  });
  txt(s, "Chapter 1, Research Gap", { x: 1.05, y: 5.86, w: 5, h: 0.22, fontSize: 8.5, color: C.dim, charSpacing: 0.8 });
  notes(s, "The gap is not that nobody has measured rollups. The gap is the combination: both families, the same node, the same failure injected, and a setup someone else can rerun. That is the space this thesis occupies.");
}

/* ---------------------------------------------------------------- 06 RQs */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "01 · THE PROBLEM", "Four questions", "Each answer is tied to a rule or an artefact in the harness — not to a dashboard screenshot.");
  const rqs = [
    ["RQ1", "Finality", "How does each design decide a batch is final on the same L1, and which demo parameters differ from production?", "contract rule + L1 submission", C.blue],
    ["RQ2", "Crash loss", "When the sequencer crashes, how many pending transactions are lost, and does L1 state stay correct?", "deterministic loss set", C.orange],
    ["RQ3", "Proof cost", "What does the mock proof cost relative to the shared batch commitment?", "isolated timings", C.blue],
    ["RQ4", "Reproducibility", "Can the comparison be repeated on a normal laptop from the committed harness?", "one command + raw artefact", C.orange],
  ];
  rqs.forEach((r, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.75 + col * 6.05, y = 2.0 + row * 2.08;
    card(s, x, y, 5.78, 1.92, { line: C.border });
    s.addShape(S.roundRect, { x: x + 0.28, y: y + 0.24, w: 0.62, h: 0.3, rectRadius: 0.5, fill: { color: r[4] === C.blue ? C.blueSoft : C.orangeSoft }, line: { color: r[4], width: 0.75 } });
    txt(s, r[0], { x: x + 0.28, y: y + 0.24, w: 0.62, h: 0.3, fontSize: 9, bold: true, color: r[4], align: "center", valign: "middle", charSpacing: 1 });
    txt(s, r[1], { x: x + 1.05, y: y + 0.22, w: 4.4, h: 0.34, fontSize: 15, bold: true });
    txt(s, r[2], { x: x + 0.28, y: y + 0.68, w: 5.2, h: 0.72, fontSize: 11.5, color: C.muted, lineSpacingMultiple: 1.05 });
    txt(s, r[3], { x: x + 0.28, y: y + 1.5, w: 5.1, h: 0.22, fontSize: 8.5, color: r[4], charSpacing: 0.8 });
  });
  txt(s, "Scope is deliberate: structure and determinism, not production performance.", {
    x: 0.75, y: 6.3, w: 11.8, h: 0.3, fontSize: 11, color: C.orange, italic: true,
  });
  notes(s, "RQ1 is answered from the contract rule and the shared submission step, not from a clock. RQ2 is answered by the loss set and L1 integrity. RQ3 compares the mock proof with the commitment both paths already pay. RQ4 is answered by whether the committed harness reruns.");
}

/* ---------------------------------------------------------------- 07 architecture */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "02 · THE FRAMEWORK", "One testbed, both architectures", "Both sequencers talk to the same Hardhat node. Block timing and network conditions cannot favour either path.");
  // driver
  card(s, 0.75, 3.0, 2.25, 1.2, { fill: C.card2 });
  txt(s, "Scenario driver", { x: 0.95, y: 3.16, w: 1.9, h: 0.3, fontSize: 12.5, bold: true });
  txt(s, "Flask · 150 / 500 / 250 tx", { x: 0.95, y: 3.48, w: 1.95, h: 0.4, fontSize: 9.5, color: C.muted, lineSpacingMultiple: 1.0 });
  // sequencers
  card(s, 3.95, 1.95, 2.85, 1.15, { line: C.blue });
  txt(s, "ZK sequencer", { x: 4.18, y: 2.1, w: 2.4, h: 0.3, fontSize: 13, bold: true, color: C.blue });
  txt(s, "port 5000 · 5 s poll", { x: 4.18, y: 2.42, w: 2.4, h: 0.25, fontSize: 9.5, color: C.muted });
  txt(s, "batch + proof", { x: 4.18, y: 2.68, w: 2.4, h: 0.25, fontSize: 9.5, color: C.muted });
  card(s, 3.95, 4.25, 2.85, 1.15, { line: C.orange });
  txt(s, "Optimistic sequencer", { x: 4.18, y: 4.4, w: 2.5, h: 0.3, fontSize: 13, bold: true, color: C.orange });
  txt(s, "port 5001 · 8 s poll", { x: 4.18, y: 4.72, w: 2.4, h: 0.25, fontSize: 9.5, color: C.muted });
  txt(s, "batch only", { x: 4.18, y: 4.98, w: 2.4, h: 0.25, fontSize: 9.5, color: C.muted });
  // L1
  card(s, 7.95, 2.55, 3.7, 1.95, { fill: C.card2, line: C.border });
  txt(s, "Shared Hardhat L1", { x: 8.2, y: 2.72, w: 3.2, h: 0.3, fontSize: 13.5, bold: true });
  txt(s, "one node · both verifiers", { x: 8.2, y: 3.04, w: 3.2, h: 0.22, fontSize: 9.5, color: C.muted });
  s.addShape(S.roundRect, { x: 8.2, y: 3.42, w: 1.55, h: 0.42, rectRadius: 0.15, fill: { color: C.blueSoft }, line: { color: C.blue, width: 0.75 } });
  txt(s, "ZKVerifier", { x: 8.2, y: 3.42, w: 1.55, h: 0.42, fontSize: 8.5, bold: true, color: C.blue, align: "center", valign: "middle" });
  s.addShape(S.roundRect, { x: 9.88, y: 3.42, w: 1.55, h: 0.42, rectRadius: 0.15, fill: { color: C.orangeSoft }, line: { color: C.orange, width: 0.75 } });
  txt(s, "OptimisticVerifier", { x: 9.88, y: 3.42, w: 1.55, h: 0.42, fontSize: 8.5, bold: true, color: C.orange, align: "center", valign: "middle" });
  txt(s, "blocks + receipts", { x: 8.2, y: 4.02, w: 3.2, h: 0.22, fontSize: 9, color: C.dim });
  // arrows
  arrow(s, 3.0, 2.55, 0.95, 0.75, { flipV: true, color: C.dim });
  arrow(s, 3.0, 3.85, 0.95, 0.95, { color: C.dim });
  arrow(s, 6.8, 2.52, 1.15, 0.8, { color: C.blue });
  arrow(s, 6.8, 4.02, 1.15, 0.8, { color: C.orange, flipV: true });
  // monitoring
  txt(s, "prometheus / grafana", { x: 0.75, y: 5.72, w: 2.5, h: 0.2, fontSize: 8.5, color: C.dim, charSpacing: 1.2 });
  card(s, 3.95, 5.85, 2.85, 0.62, { fill: C.card });
  txt(s, "Prometheus", { x: 4.15, y: 5.95, w: 2.4, h: 0.22, fontSize: 10.5, bold: true });
  txt(s, "scrapes 9100 / 9101", { x: 4.15, y: 6.16, w: 2.4, h: 0.2, fontSize: 8.5, color: C.muted });
  card(s, 7.95, 5.85, 2.7, 0.62, { fill: C.card });
  txt(s, "Grafana", { x: 8.15, y: 5.95, w: 2.3, h: 0.22, fontSize: 10.5, bold: true });
  txt(s, "saved dashboards", { x: 8.15, y: 6.16, w: 2.3, h: 0.2, fontSize: 8.5, color: C.muted });
  arrow(s, 6.85, 6.16, 1.15, 0, { color: C.dim, flipH: true, width: 0.9 });
  arrow(s, 5.38, 5.43, 0, 0.42, { color: C.dim, flipV: true, width: 0.9 });
  txt(s, "scrapes", { x: 5.48, y: 5.5, w: 1.0, h: 0.2, fontSize: 8, color: C.dim, italic: true });
  txt(s, "One Docker command  ·  two separate Python processes  ·  one shared L1", {
    x: 0.75, y: 6.65, w: 11.8, h: 0.25, fontSize: 9.5, color: C.muted, align: "center", charSpacing: 0.6,
  });
  notes(s, "The key control is the shared node. If each rollup had its own node or its own run, block production could explain a difference. Here the driver sends the same workload to two separate processes, and both anchor to the same contracts. Prometheus and Grafana sit beside the run; they do not define the result.");
}

/* ---------------------------------------------------------------- 08 L1 contracts */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "02 · THE FRAMEWORK", "Layer 1 enforces the finality rule", "The contracts are deliberately small: they store the commitment and decide when it becomes final.");
  const cols = [
    {
      x: 0.75, accent: C.blue, soft: C.blueSoft, name: "ZKVerifier", slots: "6 SLOTS",
      code: "submit(root, proof)",
      steps: ["Proof recorded", "5 L1 blocks pass", "isFinalized() returns true"],
      note: "Mock verifier: checks the proof is present, not that it is correct.",
    },
    {
      x: 6.8, accent: C.orange, soft: C.orangeSoft, name: "OptimisticVerifier", slots: "9 SLOTS",
      code: "submit(root) → challenge(id) → finalize(id)",
      steps: ["Window opens (10 blocks)", "No challenge arrives", "isFinalized() returns true"],
      note: "States: PENDING, SOFT_FINAL, HARD_FINAL, CHALLENGED.",
    },
  ];
  cols.forEach((c) => {
    card(s, c.x, 2.0, 5.78, 3.95, { line: c.accent });
    txt(s, c.name, { x: c.x + 0.28, y: 2.2, w: 3.8, h: 0.32, fontSize: 14.5, bold: true, color: c.accent });
    s.addShape(S.roundRect, { x: c.x + 4.55, y: 2.2, w: 0.95, h: 0.3, rectRadius: 0.5, fill: { color: c.soft }, line: { color: c.accent, width: 0.6 } });
    txt(s, c.slots, { x: c.x + 4.55, y: 2.2, w: 0.95, h: 0.3, fontSize: 7.5, bold: true, color: c.accent, align: "center", valign: "middle", charSpacing: 0.8 });
    s.addShape(S.roundRect, { x: c.x + 0.28, y: 2.68, w: 5.22, h: 0.46, rectRadius: 0.08, fill: { color: C.bg2 }, line: { color: C.border, width: 0.6 } });
    txt(s, c.code, { x: c.x + 0.42, y: 2.68, w: 4.95, h: 0.46, fontFace: MONO, fontSize: 9.5, color: C.muted, valign: "middle" });
    const lineX = c.x + 0.5;
    s.addShape(S.line, { x: lineX, y: 3.45, w: 0, h: 1.55, line: { color: C.border, width: 1.2 } });
    c.steps.forEach((st, i) => {
      const y = 3.35 + i * 0.56;
      s.addShape(S.ellipse, { x: lineX - 0.08, y: y + 0.06, w: 0.16, h: 0.16, fill: { color: c.accent }, line: { color: c.accent } });
      txt(s, st, { x: c.x + 0.8, y, w: 4.6, h: 0.3, fontSize: 12, color: C.text });
    });
    txt(s, c.note, { x: c.x + 0.28, y: 5.35, w: 5.15, h: 0.4, fontSize: 9, color: C.dim, italic: true, lineSpacingMultiple: 1.0 });
  });
  txt(s, "Same interface, different clock. The demo compresses the window; it does not change the rule.", {
    x: 0.75, y: 6.35, w: 11.8, h: 0.3, fontSize: 12, color: C.orange, align: "center", italic: true,
  });
  notes(s, "Both contracts expose the same two ideas: submit a commitment and ask whether it is final. ZK checks that a proof is present and waits five blocks. Optimistic opens a ten-block window, allows a challenge, and finalises if none arrives. The storage difference, six slots against nine, is one reason the Optimistic receipt costs slightly more gas.");
}

/* ---------------------------------------------------------------- 09 L2 sequencers */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "02 · THE FRAMEWORK", "Two sequencers, one pipeline", "Each path batches independently, then submits to its own verifier on the shared node.");
  const heads = [["ACCEPT", 2.7], ["BUFFER", 4.65], ["BATCH", 6.6], ["COMMIT", 8.55], ["ANCHOR", 10.5]];
  heads.forEach((h) => txt(s, h[0], { x: h[1], y: 1.86, w: 1.75, h: 0.2, fontSize: 8, bold: true, color: C.dim, charSpacing: 1.5, align: "center" }));
  const stepW = 1.75, stepH = 0.95;
  const lanes = [
    { y: 2.28, accent: C.blue, soft: C.blueSoft, label: "ZK PATH", poll: "5 s poll", steps: [["POST /tx", "202 accepted"], ["Pending pool", "in memory"], ["100 tx", "batch threshold"], ["Commitment", "+ mock proof"], ["ZKVerifier", "L1 submit"]] },
    { y: 4.48, accent: C.orange, soft: C.orangeSoft, label: "OPTIMISTIC", poll: "8 s poll", steps: [["POST /tx", "202 accepted"], ["Pending pool", "in memory"], ["200 tx", "batch threshold"], ["Commitment", "no proof"], ["OptimisticVerifier", "L1 submit"]] },
  ];
  lanes.forEach((lane) => {
    card(s, 0.75, lane.y, 1.7, stepH, { fill: lane.soft, line: lane.accent });
    txt(s, lane.label, { x: 0.88, y: lane.y + 0.18, w: 1.45, h: 0.28, fontSize: 10.5, bold: true, color: lane.accent, charSpacing: 1.2 });
    txt(s, lane.poll, { x: 0.88, y: lane.y + 0.5, w: 1.45, h: 0.22, fontSize: 8.5, color: C.muted });
    lane.steps.forEach((st, i) => {
      const x = 2.7 + i * 1.95;
      card(s, x, lane.y, stepW, stepH, { fill: C.card, line: i === 3 ? lane.accent : C.border });
      txt(s, st[0], { x: x + 0.12, y: lane.y + 0.16, w: stepW - 0.24, h: 0.3, fontSize: 10.5, bold: true, color: i === 3 ? lane.accent : C.text, align: "center" });
      txt(s, st[1], { x: x + 0.1, y: lane.y + 0.5, w: stepW - 0.2, h: 0.25, fontSize: 8.5, color: C.muted, align: "center" });
      if (i < 4) s.addShape(S.rightArrow, { x: x + stepW + 0.04, y: lane.y + 0.36, w: 0.14, h: 0.22, fill: { color: C.dim }, line: { color: C.dim } });
    });
  });
  // shared helper marker between the two commit steps
  s.addShape(S.roundRect, { x: 8.48, y: 3.83, w: 1.9, h: 0.3, rectRadius: 0.5, fill: { color: C.card2 }, line: { color: C.teal, width: 0.75 } });
  txt(s, "same commitment helper", { x: 8.48, y: 3.83, w: 1.9, h: 0.3, fontSize: 7.5, bold: true, color: C.teal, align: "center", valign: "middle", charSpacing: 0.4 });
  txt(s, "Separate processes: one can fail while the other keeps running. Both call the same helper before they diverge.", {
    x: 0.75, y: 6.35, w: 11.8, h: 0.3, fontSize: 10.5, color: C.muted, align: "center", italic: true,
  });
  notes(s, "The pipeline is intentionally identical up to the commitment. The ZK lane adds a mock proof; the Optimistic lane does not. The thresholds differ, 100 against 200, and so do the polling intervals. Those are configuration choices, not measured optima, and they drive the batch counts and crash-loss numbers later.");
}

/* ---------------------------------------------------------------- 10 commitment */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "02 · THE FRAMEWORK", "The same commitment on both paths", "If the hash differed, a timing difference could come from the hash rather than the architecture.");
  // tree lines first
  const rootC = 3.5, rootY = 2.05, nodeY = 3.15, leafY = 4.45;
  s.addShape(S.line, { x: 2.45, y: rootY + 0.65, w: 1.05, h: 0.45, flipH: true, line: { color: C.border, width: 1 } });
  s.addShape(S.line, { x: rootC, y: rootY + 0.65, w: 1.05, h: 0.45, line: { color: C.border, width: 1 } });
  [0, 1, 2, 3].forEach((i) => {
    const nodeCx = i < 2 ? 2.425 : 4.575;
    const leafCx = 1.475 + i * 1.42;
    s.addShape(S.line, {
      x: Math.min(nodeCx, leafCx), y: nodeY + 0.55,
      w: Math.abs(nodeCx - leafCx), h: 0.7,
      flipH: leafCx < nodeCx,
      line: { color: C.border, width: 1 },
    });
  });
  // nodes
  card(s, 2.1, 2.05, 2.8, 0.65, { fill: C.card2, line: C.orange });
  txt(s, "ROOT  ·  bytes32", { x: 2.1, y: 2.05, w: 2.8, h: 0.65, fontSize: 10.5, bold: true, color: C.orange, align: "center", valign: "middle", charSpacing: 0.8 });
  card(s, 1.55, 3.15, 1.75, 0.55, { fill: C.card });
  txt(s, "H(01)", { x: 1.55, y: 3.15, w: 1.75, h: 0.55, fontFace: MONO, fontSize: 10, color: C.muted, align: "center", valign: "middle" });
  card(s, 3.7, 3.15, 1.75, 0.55, { fill: C.card });
  txt(s, "H(23)", { x: 3.7, y: 3.15, w: 1.75, h: 0.55, fontFace: MONO, fontSize: 10, color: C.muted, align: "center", valign: "middle" });
  // leaves
  const leaves = ["Tx A", "Tx B", "Tx C", "Tx D"];
  leaves.forEach((l, i) => {
    const x = 0.9 + i * 1.42;
    card(s, x, 4.45, 1.15, 0.5, { fill: C.card });
    txt(s, l, { x, y: 4.45, w: 1.15, h: 0.5, fontSize: 9, color: C.muted, align: "center", valign: "middle" });
  });
  txt(s, "keccak256 binary Merkle root over encoded transaction fields", { x: 0.75, y: 5.3, w: 5.9, h: 0.3, fontSize: 9.5, color: C.dim, italic: true });
  txt(s, "It is a batch commitment, not a post-execution state root.", { x: 0.75, y: 5.62, w: 5.9, h: 0.3, fontSize: 9.5, color: C.orange, italic: true });

  const rows = [
    ["One helper", "commitment.py is called by both sequencers before they diverge."],
    ["Pinned", "A golden vector fixes the expected value."],
    ["Checked", "An integration test asserts commitment parity between paths."],
    ["Honest scope", "It attests to the batch contents, not to an executed state."],
  ];
  rows.forEach((r, i) => {
    const y = 2.05 + i * 0.98;
    s.addShape(S.rect, { x: 6.85, y: y + 0.08, w: 0.05, h: 0.55, fill: { color: i === 3 ? C.orange : C.blue }, line: { color: i === 3 ? C.orange : C.blue } });
    txt(s, r[0], { x: 7.1, y, w: 5.2, h: 0.28, fontSize: 12.5, bold: true, color: C.text });
    txt(s, r[1], { x: 7.1, y: y + 0.3, w: 5.25, h: 0.45, fontSize: 10.5, color: C.muted, lineSpacingMultiple: 1.0 });
  });
  s.addShape(S.roundRect, { x: 6.85, y: 6.15, w: 5.6, h: 0.42, rectRadius: 0.5, fill: { color: C.blueSoft }, line: { color: C.blue, width: 0.75 } });
  txt(s, "32 bytes · deterministic · identical on both paths", { x: 6.85, y: 6.15, w: 5.6, h: 0.42, fontSize: 9, bold: true, color: C.blue, align: "center", valign: "middle", charSpacing: 0.6 });
  notes(s, "This slide protects the comparison. If each path hashed its batch differently, a timing difference would be uninterpretable. Both call the same helper on the same encoded transaction fields and produce the same 32-byte root. The golden vector and the parity test keep that honest. We are also explicit that this is a batch commitment, not a state-transition root.");
}

/* ---------------------------------------------------------------- 11 observability */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "02 · THE FRAMEWORK", "Built to be watched, and re-run", "Live metrics show the system working; the committed artefact is what the thesis reports.");
  s.addShape(S.roundRect, { x: 0.75, y: 2.0, w: 5.55, h: 0.55, rectRadius: 0.08, fill: { color: C.bg2 }, line: { color: C.border, width: 0.75 } });
  txt(s, "docker compose up --build", { x: 0.95, y: 2.0, w: 5.15, h: 0.55, fontFace: MONO, fontSize: 10.5, color: C.teal, valign: "middle" });
  const rows = [
    ["Prometheus", "txs, batches, pending, submission latency, proof time"],
    ["Grafana", "saved dashboards for both sequencers"],
    ["Flask", "scenario driver and live counters"],
  ];
  rows.forEach((r, i) => {
    const y = 2.85 + i * 0.82;
    txt(s, r[0], { x: 0.75, y, w: 1.6, h: 0.28, fontSize: 12.5, bold: true, color: i === 0 ? C.orange : C.text });
    txt(s, r[1], { x: 2.35, y: y + 0.02, w: 3.95, h: 0.5, fontSize: 10, color: C.muted, lineSpacingMultiple: 1.0 });
  });
  s.addShape(S.roundRect, { x: 0.75, y: 5.45, w: 5.55, h: 0.42, rectRadius: 0.5, fill: { color: C.card2 }, line: { color: C.border, width: 0.75 } });
  txt(s, "measurement/raw/baseline-path-a.json", { x: 0.9, y: 5.45, w: 5.25, h: 0.42, fontFace: MONO, fontSize: 8.5, color: C.muted, align: "center", valign: "middle" });
  txt(s, "Live metrics for watching. The raw artefact for reporting.", { x: 0.75, y: 6.05, w: 5.55, h: 0.45, fontSize: 10, color: C.dim, italic: true, lineSpacingMultiple: 1.0 });
  // screenshot
  card(s, 6.7, 1.92, 5.9, 3.42, { fill: C.card, line: C.border });
  s.addImage({ path: IMG + "/dashboards/flask-dashboard-overview.png", x: 6.8, y: 2.02, w: 5.7, h: 3.21 });
  txt(s, "Flask dashboard during a dual run — illustration, not evidence.", { x: 6.7, y: 5.45, w: 5.9, h: 0.3, fontSize: 9, color: C.dim, italic: true, align: "center" });
  txt(s, "ports 3000 · 3001 · 9100 · 9101", { x: 6.7, y: 5.78, w: 5.9, h: 0.25, fontSize: 8.5, color: C.dim, align: "center", charSpacing: 1.0 });
  notes(s, "There are two layers of observability. The live stack is for watching the system and triggering scenarios. The evidence layer is the committed JSON artefact and the golden vector. The dashboard screenshot is here to show what the system looks like, not to support a number. We say that explicitly in the thesis too.");
}

/* ---------------------------------------------------------------- 12 tests */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "02 · THE FRAMEWORK", "Thirty-seven automated tests", "The Python tiers mock web3 and Prometheus, so they run without a node or the Docker stack.");
  txt(s, "37", { x: 0.75, y: 2.0, w: 3.4, h: 1.25, fontSize: 72, bold: true, color: C.orange });
  txt(s, "automated tests", { x: 0.8, y: 3.18, w: 3.4, h: 0.3, fontSize: 13, color: C.muted });
  s.addShape(S.roundRect, { x: 0.75, y: 3.72, w: 2.55, h: 0.38, rectRadius: 0.5, fill: { color: C.card2 }, line: { color: C.border, width: 0.75 } });
  txt(s, "30 Python  +  7 Hardhat", { x: 0.75, y: 3.72, w: 2.55, h: 0.38, fontSize: 8.5, bold: true, color: C.text, align: "center", valign: "middle", charSpacing: 0.6 });
  txt(s, "30 Python tests replace web3 and the Prometheus client with mocks. The 7 Hardhat tests run real Solidity.", { x: 0.8, y: 4.35, w: 3.1, h: 1.4, fontSize: 10.5, color: C.muted, lineSpacingMultiple: 1.1 });

  const rows = [
    ["Unit", "19", "9 commitment · 5 ZK · 5 Optimistic", C.blue, 7.0],
    ["Integration", "7", "dual sequencer · parity · multi-batch", C.teal, 3.0],
    ["Adversarial", "4", "crash · congestion · invalid root", C.orange, 1.7],
    ["Contracts", "7", "WithdrawalEscrow · real Solidity", C.orange, 3.0],
  ];
  rows.forEach((r, i) => {
    const y = 1.98 + i * 1.03;
    card(s, 4.35, y, 8.23, 0.86, { fill: C.card });
    txt(s, r[1], { x: 4.55, y: y + 0.13, w: 0.8, h: 0.55, fontSize: 24, bold: true, color: r[3] });
    txt(s, r[0], { x: 5.45, y: y + 0.12, w: 2.1, h: 0.3, fontSize: 13, bold: true });
    txt(s, r[2], { x: 5.45, y: y + 0.44, w: 4.9, h: 0.28, fontSize: 9.5, color: C.muted });
    s.addShape(S.rect, { x: 10.55, y: y + 0.62, w: r[4], h: 0.05, fill: { color: r[3] }, line: { color: r[3] } });
  });
  txt(s, "CI runs the Python suite on every push; Hardhat tests run against the real escrow contract.", {
    x: 4.35, y: 6.25, w: 8.2, h: 0.3, fontSize: 10, color: C.muted, italic: true,
  });
  notes(s, "The test suite is part of the contribution, not an appendix. The commitment tier pins the golden vector. The sequencer tiers check thresholds and metrics. Integration checks parity and batch ratios. Adversarial checks crash behaviour and invalid-state handling. The Hardhat tier is separate because it runs real Solidity against an in-process chain.");
}

/* ---------------------------------------------------------------- 13 setup */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "03 · THE RESULTS", "What we ran", "A controlled local environment, one shared L1, and five scenarios.");
  const facts = [
    ["HOST", "Developer laptop · 8 GB for Docker"],
    ["LAYER 1", "Hardhat · automining · no wall-clock timer"],
    ["WORKLOAD", "900 tx per sequencer · 150 + 500 + 250"],
    ["EVIDENCE", "Raw artefact for timings and loss · receipts for gas"],
  ];
  facts.forEach((f, i) => {
    const y = 2.0 + i * 0.95;
    txt(s, f[0], { x: 0.75, y, w: 1.5, h: 0.22, fontSize: 8.5, bold: true, color: C.orange, charSpacing: 1.5 });
    txt(s, f[1], { x: 0.75, y: y + 0.23, w: 5.35, h: 0.4, fontSize: 11.5, color: C.text, lineSpacingMultiple: 1.0 });
  });
  txt(s, "The environment is deliberately boring: one machine, one node, no network noise.", { x: 0.75, y: 5.95, w: 5.3, h: 0.5, fontSize: 10, color: C.dim, italic: true, lineSpacingMultiple: 1.0 });

  const sc = [
    ["A", "Normal load", "150 tx", C.blue],
    ["B", "High load", "500 tx", C.blue],
    ["C", "Batch analysis", "250 tx", C.teal],
    ["D", "Sequencer crash", "RPC drops mid-batch", C.orange],
    ["E", "Invalid state", "verifier rejects", C.orange],
  ];
  sc.forEach((r, i) => {
    const y = 2.0 + i * 0.78;
    card(s, 6.75, y, 5.83, 0.64, { fill: C.card });
    s.addShape(S.roundRect, { x: 6.92, y: y + 0.13, w: 0.38, h: 0.38, rectRadius: 0.18, fill: { color: r[3] === C.teal ? C.card2 : (r[3] === C.blue ? C.blueSoft : C.orangeSoft) }, line: { color: r[3], width: 0.75 } });
    txt(s, r[0], { x: 6.92, y: y + 0.13, w: 0.38, h: 0.38, fontSize: 10, bold: true, color: r[3], align: "center", valign: "middle" });
    txt(s, r[1], { x: 7.45, y: y + 0.1, w: 2.8, h: 0.28, fontSize: 11.5, bold: true });
    txt(s, r[2], { x: 9.9, y: y + 0.1, w: 2.45, h: 0.28, fontSize: 9.5, color: C.muted, align: "right" });
  });
  txt(s, "Dashboard screenshots illustrate the run; no number is read from them.", {
    x: 6.75, y: 6.15, w: 5.83, h: 0.3, fontSize: 10, color: C.orange, italic: true, align: "right",
  });
  notes(s, "The workload is 900 transactions per sequencer across three load scenarios. The two adversarial scenarios are separate: one drops RPC mid-batch, the other makes the verifier reject. The environment removes network variance on purpose, which helps comparison but limits external validity. We return to that.");
}

/* ---------------------------------------------------------------- 14 finality */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "03 · THE RESULTS", "Finality is a rule, not a stopwatch", "The two contracts wait for different events. Hardhat cannot turn those rules into wall-clock latency.");
  // ZK timeline
  txt(s, "ZK", { x: 0.8, y: 2.12, w: 1.1, h: 0.35, fontSize: 18, bold: true, color: C.blue });
  txt(s, "proof + delay", { x: 0.8, y: 2.48, w: 1.4, h: 0.22, fontSize: 9, color: C.muted });
  s.addShape(S.roundRect, { x: 2.35, y: 2.15, w: 3.9, h: 0.68, rectRadius: 0.08, fill: { color: C.blueSoft }, line: { color: C.blue, width: 0.75 } });
  txt(s, "proof accepted + 5 L1 blocks", { x: 2.35, y: 2.15, w: 3.9, h: 0.68, fontSize: 10.5, color: C.text, align: "center", valign: "middle" });
  s.addShape(S.roundRect, { x: 6.38, y: 2.22, w: 0.95, h: 0.52, rectRadius: 0.5, fill: { color: C.card2 }, line: { color: C.teal, width: 0.75 } });
  txt(s, "FINAL", { x: 6.38, y: 2.22, w: 0.95, h: 0.52, fontSize: 8.5, bold: true, color: C.teal, align: "center", valign: "middle", charSpacing: 1 });
  txt(s, "≈ 15 s in production (assumption)", { x: 2.35, y: 2.92, w: 4.6, h: 0.24, fontSize: 9, color: C.blue });

  // Optimistic timeline
  txt(s, "OPT", { x: 0.8, y: 4.05, w: 1.1, h: 0.35, fontSize: 18, bold: true, color: C.orange });
  txt(s, "challenge window", { x: 0.8, y: 4.42, w: 1.5, h: 0.22, fontSize: 9, color: C.muted });
  s.addShape(S.roundRect, { x: 2.35, y: 4.08, w: 8.45, h: 0.68, rectRadius: 0.08, fill: { color: C.orangeSoft }, line: { color: C.orange, width: 0.75 } });
  txt(s, "10-block challenge window in the demo", { x: 2.35, y: 4.08, w: 8.45, h: 0.68, fontSize: 10.5, color: C.text, align: "center", valign: "middle" });
  s.addShape(S.roundRect, { x: 10.93, y: 4.15, w: 0.95, h: 0.52, rectRadius: 0.5, fill: { color: C.card2 }, line: { color: C.teal, width: 0.75 } });
  txt(s, "FINAL", { x: 10.93, y: 4.15, w: 0.95, h: 0.52, fontSize: 8.5, bold: true, color: C.teal, align: "center", valign: "middle", charSpacing: 1 });
  txt(s, "≈ 7 days in production (assumption)", { x: 2.35, y: 4.85, w: 5.0, h: 0.24, fontSize: 9, color: C.orange });
  txt(s, "not to scale", { x: 10.55, y: 5.06, w: 1.35, h: 0.2, fontSize: 8.5, color: C.dim, italic: true, align: "right" });

  // ratio + caveat
  card(s, 0.75, 5.45, 5.55, 1.2, { fill: C.card2, line: C.orange });
  txt(s, "≈ 40,320×", { x: 1.0, y: 5.56, w: 3.7, h: 0.55, fontSize: 30, bold: true, color: C.orange });
  txt(s, "assumed production ratio  ·  604,800 s / 15 s", { x: 1.0, y: 6.12, w: 5.1, h: 0.24, fontSize: 8.5, color: C.muted });
  card(s, 6.55, 5.45, 6.03, 1.2, { fill: C.card, line: C.border });
  txt(s, "Both values are protocol-parameter assumptions. Hardhat mines only on transactions, so no wall-clock finality is measured.", {
    x: 6.78, y: 5.56, w: 5.6, h: 0.7, fontSize: 10, color: C.muted, lineSpacingMultiple: 1.05,
  });
  txt(s, "Production window cited to Arbitrum; ZK delay is an assumption.", { x: 6.78, y: 6.27, w: 5.6, h: 0.22, fontSize: 7.5, color: C.dim });
  notes(s, "This is the headline finding, and it is architectural. The ZK rule accepts a proof and then waits five blocks in our testbed. The Optimistic rule waits for a ten-block window. In production those are often summarised as about fifteen seconds against seven days, which is roughly forty thousand times. We do not measure that ratio here; it is an assumption about protocol parameters. Hardhat has no wall-clock finality to measure.");
}

/* ---------------------------------------------------------------- 15 timing */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "03 · THE RESULTS", "The proof step is cheap — and mocked", "Both paths pay the same commitment cost. The ZK-only step is a domain-separated keccak hash.");
  const kpis = [
    ["3.64 ms", "COMMITMENT P95", "100 tx · both paths", C.blue],
    ["6.80 ms", "COMMITMENT P95", "200 tx · both paths", C.blue],
    ["0.008 ms", "MOCK PROOF P95", "100 tx · ZK only", C.orange],
    ["0.007 ms", "MOCK PROOF P95", "200 tx · ZK only", C.orange],
  ];
  kpis.forEach((k, i) => {
    const x = 0.75 + i * 3.01;
    card(s, x, 2.0, 2.82, 1.55, { fill: C.card, line: k[3] });
    txt(s, k[0], { x: x + 0.22, y: 2.15, w: 2.4, h: 0.55, fontSize: 26, bold: true, color: k[3] });
    txt(s, k[1], { x: x + 0.22, y: 2.76, w: 2.4, h: 0.22, fontSize: 7.5, bold: true, color: C.muted, charSpacing: 1.2 });
    txt(s, k[2], { x: x + 0.22, y: 3.02, w: 2.45, h: 0.25, fontSize: 9, color: C.dim });
  });
  const rows = [
    ["Same helper", "Both paths call the same commitment function, so the hash cannot explain a timing gap."],
    ["Three orders of magnitude", "The mock proof is far smaller than the commitment it accompanies."],
    ["Not a prover", "A domain-separated keccak hash, not a SNARK. Real Groth16 cost remains open."],
  ];
  rows.forEach((r, i) => {
    const y = 3.9 + i * 0.78;
    s.addShape(S.rect, { x: 0.75, y: y + 0.08, w: 0.05, h: 0.48, fill: { color: i === 2 ? C.orange : C.blue }, line: { color: i === 2 ? C.orange : C.blue } });
    txt(s, r[0], { x: 1.0, y, w: 3.1, h: 0.28, fontSize: 12, bold: true });
    txt(s, r[1], { x: 4.15, y: y + 0.01, w: 8.3, h: 0.4, fontSize: 10.5, color: C.muted });
  });
  txt(s, "Source: measurement/raw/baseline-path-a.json · 5,000 iterations per timing.", {
    x: 0.75, y: 6.45, w: 11.8, h: 0.25, fontSize: 8.5, color: C.dim,
  });
  notes(s, "The commitment is the shared cost, so it is identical by construction. At 100 transactions it is 3.64 milliseconds at P95; at 200 it is 6.80. The ZK-only mock proof is about 0.008 milliseconds, roughly three orders of magnitude smaller. That number describes the mock, not a real prover. A Groth16 proof would be seconds on ordinary hardware, which is exactly why real proving is future work.");
}

/* ---------------------------------------------------------------- 16 crash */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "03 · THE RESULTS", "A crash loses the pool, not the chain", "Both sequencers keep pending transactions in memory. Layer 1 keeps only what was already committed.");
  const panels = [
    ["ZK", "100", "transactions lost at crash", "= ZK batch threshold", C.blue, C.blueSoft],
    ["OPTIMISTIC", "200", "transactions lost at crash", "= Optimistic batch threshold", C.orange, C.orangeSoft],
  ];
  panels.forEach((p, i) => {
    const x = 0.75 + i * 6.2;
    card(s, x, 2.0, 5.6, 2.3, { fill: C.card, line: p[4] });
    txt(s, p[0], { x: x + 0.3, y: 2.15, w: 3.0, h: 0.25, fontSize: 9, bold: true, color: p[4], charSpacing: 1.5 });
    txt(s, p[1], { x: x + 0.3, y: 2.4, w: 3.0, h: 0.95, fontSize: 54, bold: true, color: p[4] });
    txt(s, p[2], { x: x + 0.3, y: 3.38, w: 4.9, h: 0.3, fontSize: 11, color: C.muted });
    txt(s, p[3], { x: x + 0.3, y: 3.72, w: 4.9, h: 0.3, fontSize: 10, color: p[4], italic: true });
  });
  card(s, 0.75, 4.55, 11.8, 0.7, { fill: C.card2, line: C.teal });
  s.addShape(S.ellipse, { x: 1.0, y: 4.72, w: 0.36, h: 0.36, fill: { color: C.card2 }, line: { color: C.teal, width: 1 } });
  txt(s, "✓", { x: 1.0, y: 4.72, w: 0.36, h: 0.36, fontSize: 12, bold: true, color: C.teal, align: "center", valign: "middle" });
  txt(s, "L1 state integrity preserved in both runs", { x: 1.5, y: 4.55, w: 6.2, h: 0.7, fontSize: 12.5, bold: true, color: C.teal, valign: "middle" });
  txt(s, "no partial or inconsistent batch was committed", { x: 7.5, y: 4.55, w: 4.8, h: 0.7, fontSize: 9.5, color: C.muted, align: "right", valign: "middle" });
  const notesRows = [
    ["In-memory pool", "No persistence across restart."],
    ["Deterministic loss", "Accepted but unconfirmed = threshold."],
    ["Not measured", "Restart time; no live process is killed."],
  ];
  notesRows.forEach((r, i) => {
    const x = 0.75 + i * 4.0;
    txt(s, r[0], { x, y: 5.55, w: 3.7, h: 0.28, fontSize: 11.5, bold: true, color: i === 2 ? C.orange : C.text });
    txt(s, r[1], { x, y: 5.86, w: 3.7, h: 0.45, fontSize: 9.5, color: C.muted, lineSpacingMultiple: 1.0 });
  });
  notes(s, "The crash scenario drops RPC while the pool is full. Both sequencers lose their in-memory pool, but Layer 1 remains consistent because only complete submissions were anchored. The scale differs because the batches differ: 100 against 200. We do not kill a live process and we do not time a restart, so recovery latency remains open.");
}

/* ---------------------------------------------------------------- 17 gas */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "03 · THE RESULTS", "Per-submission gas is close", "The Optimistic commitment struct writes more storage, so it costs slightly more per submission.");
  card(s, 0.75, 1.95, 6.3, 4.2, { fill: C.card });
  txt(s, "GAS PER L1 SUBMISSION · HARDHAT", { x: 1.0, y: 2.1, w: 5.8, h: 0.22, fontSize: 8.5, bold: true, color: C.muted, charSpacing: 1.5 });
  s.addChart(pptx.ChartType.bar, [{
    name: "Gas",
    labels: ["ZK", "Optimistic"],
    values: [165000, 171000],
  }], {
    x: 0.95, y: 2.45, w: 5.9, h: 3.45,
    chartColors: [C.blue, C.orange],
    showLegend: false,
    showValue: true,
    dataLabelColor: C.text,
    dataLabelFontSize: 12,
    dataLabelFontBold: true,
    dataLabelFormatCode: "#,##0",
    dataLabelPosition: "outEnd",
    barGapWidthPct: 55,
    catAxisLabelColor: C.muted,
    catAxisLabelFontSize: 11,
    valAxisLabelColor: C.dim,
    valAxisLabelFontSize: 8,
    valAxisMinVal: 0,
    valAxisMaxVal: 200000,
    valAxisMajorUnit: 50000,
    valGridLine: { color: "1B2740", style: "dash" },
    catAxisLineShow: false,
    valAxisLineShow: false,
    chartArea: { fill: { color: C.card }, border: { color: C.card } },
    plotArea: { fill: { color: C.card } },
  });
  const kpis = [
    ["1,650", "gas per tx · ZK", "165,000 / 100"],
    ["855", "gas per tx · Optimistic", "171,000 / 200"],
  ];
  kpis.forEach((k, i) => {
    const y = 2.0 + i * 1.65;
    card(s, 7.45, y, 5.1, 1.4, { fill: C.card, line: i === 0 ? C.blue : C.orange });
    txt(s, k[0], { x: 7.7, y: y + 0.16, w: 2.1, h: 0.6, fontSize: 28, bold: true, color: i === 0 ? C.blue : C.orange });
    txt(s, k[1], { x: 7.7, y: y + 0.76, w: 4.5, h: 0.25, fontSize: 9, color: C.muted });
    txt(s, k[2], { x: 7.7, y: y + 1.02, w: 4.5, h: 0.22, fontSize: 8.5, color: C.dim, fontFace: MONO });
  });
  txt(s, "Full batches; derived from the configured thresholds, not a measured workload.", { x: 7.45, y: 5.38, w: 5.1, h: 0.4, fontSize: 9, color: C.dim, italic: true, lineSpacingMultiple: 1.0 });
  txt(s, "Hardhat receipts with a fixed gas price. Relative comparison only — no multi-batch total, no dollar estimate.", {
    x: 0.75, y: 6.4, w: 11.8, h: 0.3, fontSize: 10, color: C.orange, italic: true,
  });
  notes(s, "Per submission, ZK is about 165,000 gas and Optimistic about 171,000. The difference tracks the larger Optimistic struct: nine storage slots against six. Because the batches differ, the derived per-transaction figures are 1,650 and 855. These are local Hardhat receipts with a fixed price. They support a relative comparison, not a mainnet cost prediction.");
}

/* ---------------------------------------------------------------- 18 limitations */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "03 · THE RESULTS", "What we do not claim", "The harness answers questions about structure and determinism. It does not predict production performance.");
  const limits = [
    ["No wall-clock finality", "Hardhat mines only on transactions."],
    ["No TPS comparison", "The injection loop dominates the gauge."],
    ["No real proving cost", "The proof is a keccak mock, not a SNARK."],
    ["No total gas", "Per-submission receipts only."],
    ["No restart time", "Loss is measured; recovery latency is not."],
    ["No reorg, censorship or DA test", "Analysed architecturally only."],
  ];
  const w = 3.8;
  limits.forEach((l, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 0.75 + col * 4.07, y = 1.98 + row * 1.95;
    card(s, x, y, w, 1.75, { fill: C.card });
    s.addShape(S.ellipse, { x: x + 0.24, y: y + 0.22, w: 0.34, h: 0.34, fill: { color: C.orangeSoft }, line: { color: C.orange, width: 0.75 } });
    txt(s, "×", { x: x + 0.24, y: y + 0.2, w: 0.34, h: 0.36, fontSize: 14, bold: true, color: C.orange, align: "center", valign: "middle" });
    txt(s, l[0], { x: x + 0.7, y: y + 0.2, w: 2.95, h: 0.62, fontSize: 11.5, bold: true, lineSpacingMultiple: 1.0 });
    txt(s, l[1], { x: x + 0.24, y: y + 0.98, w: 3.35, h: 0.55, fontSize: 9.5, color: C.muted, lineSpacingMultiple: 1.0 });
  });
  txt(s, "The rule is faithful. The clock and the cryptography are not.", {
    x: 0.75, y: 6.05, w: 11.8, h: 0.35, fontSize: 14, color: C.orange, italic: true, align: "center",
  });
  txt(s, "These limits define the scope of every number in this talk.", { x: 0.75, y: 6.43, w: 11.8, h: 0.25, fontSize: 9.5, color: C.dim, align: "center" });
  notes(s, "This slide is deliberately blunt. The finality rule is faithful, but the clock is not, because Hardhat mines on transactions. The proof is structurally present, but it is not a SNARK. Throughput is dominated by the injector. Gas is per submission. And reorgs, censorship and data availability are analysed, not tested. Saying this explicitly protects the results.");
}

/* ---------------------------------------------------------------- 19 contributions */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "04 · WHAT IT MEANS", "The harness is the contribution", "Neither design dominates. The value is a controlled way to see where each one trades away.");
  const contrib = [
    ["01", "Controlled comparison", "Both rollups on one L1, under the same load and the same failures."],
    ["02", "A fair hash", "One canonical commitment on both paths, so the architecture is the variable."],
    ["03", "Reproducible evidence", "One command, a golden vector, and a committed raw artefact."],
    ["04", "Extensible by design", "A third architecture needs a sequencer, a contract, a Compose service and tests."],
  ];
  contrib.forEach((c, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.75 + col * 6.05, y = 2.0 + row * 1.95;
    card(s, x, y, 5.78, 1.78, { fill: C.card, line: i === 2 ? C.orange : C.border });
    txt(s, c[0], { x: x + 0.28, y: y + 0.24, w: 0.8, h: 0.3, fontSize: 13, bold: true, color: C.orange });
    txt(s, c[1], { x: x + 1.05, y: y + 0.22, w: 4.4, h: 0.35, fontSize: 14.5, bold: true });
    txt(s, c[2], { x: x + 1.05, y: y + 0.7, w: 4.4, h: 0.8, fontSize: 10.5, color: C.muted, lineSpacingMultiple: 1.05 });
  });
  card(s, 0.75, 6.0, 11.8, 0.82, { fill: C.card2, line: C.orange });
  txt(s, "Withdrawal latency favours ZK. Fewer L1 submissions favour Optimistic. Neither dominates.", {
    x: 1.0, y: 6.0, w: 11.3, h: 0.82, fontSize: 12.5, color: C.text, align: "center", valign: "middle",
  });
  notes(s, "The contribution is not a winner. It is a testbed that makes the trade-off visible and rerunnable. The shared commitment is what makes the comparison fair. The golden vector and raw artefact make it checkable. And the interface is small enough that a third architecture can be added without touching the first two.");
}

/* ---------------------------------------------------------------- 20 future */
{
  const s = pptx.addSlide();
  addBg(s);
  header(s, "04 · WHAT IT MEANS", "What comes next", "Ordered by cost, from a scripted check to a real prover.");
  const items = [
    ["01", "Wallet harness", "Replace the manual wallet page with a script that deposits, waits, claims and checks balances. Runs in CI."],
    ["02", "One rule outside rollups", "A plain batch poster that commits and finalises in one block; Validium later if data availability is the question."],
    ["03", "Public testnet", "Sepolia once local checks are stable; block times vary, so wall-clock finality becomes measurable."],
    ["04", "Real Groth16", "Circuit, proving key and more memory. One batch is enough for a first number."],
  ];
  items.forEach((it, i) => {
    const y = 1.98 + i * 0.98;
    txt(s, it[0], { x: 0.75, y, w: 0.5, h: 0.28, fontSize: 11, bold: true, color: C.orange });
    txt(s, it[1], { x: 1.28, y: y - 0.02, w: 4.9, h: 0.28, fontSize: 12, bold: true });
    txt(s, it[2], { x: 1.28, y: y + 0.26, w: 5.0, h: 0.55, fontSize: 9.5, color: C.muted, lineSpacingMultiple: 1.0 });
  });
  // AI safety card
  card(s, 6.95, 1.95, 5.63, 4.15, { fill: C.card, line: C.orange });
  txt(s, "AI SAFETY  ·  IN PARALLEL", { x: 7.2, y: 2.12, w: 5.0, h: 0.22, fontSize: 8.5, bold: true, color: C.orange, charSpacing: 1.6 });
  const ai = [
    ["Society", "ELTE AI Safety Society: the reading group follows the BlueDot Impact course order; a team member holds the certificate to lead the first session."],
    ["Research direction", "A validity proof and a fraud proof are two ways to check a claim — the same question applies to AI outputs."],
    ["Practical task", "Log where each AI suggestion came from, which test was run, and whether it was kept."],
  ];
  let ay = 2.5;
  ai.forEach((a) => {
    txt(s, a[0], { x: 7.2, y: ay, w: 4.9, h: 0.24, fontSize: 9.5, bold: true, color: C.text });
    txt(s, a[1], { x: 7.2, y: ay + 0.26, w: 5.0, h: 0.72, fontSize: 9.5, color: C.muted, lineSpacingMultiple: 1.03 });
    ay += 1.13;
  });
  // closing band
  card(s, 0.75, 6.25, 11.8, 0.66, { fill: C.card2, line: C.orange });
  txt(s, "Thank you. Questions?", { x: 1.0, y: 6.25, w: 6.4, h: 0.66, fontSize: 18, bold: true, color: C.text, valign: "middle" });
  txt(s, "Anas Mohamed Aziz Najjar  ·  MSc Thesis  ·  2026", { x: 7.2, y: 6.25, w: 5.1, h: 0.66, fontSize: 9, color: C.muted, align: "right", valign: "middle" });
  notes(s, "The technical order is deliberate: the wallet harness is a small removal of a manual step; a non-rollup rule tests whether the framework generalises; a public testnet makes wall-clock finality measurable; real Groth16 is the heaviest item. In parallel, the AI safety work turns the validity-versus-fraud-proof distinction into a practical way to check AI claims and to log AI use. Thank you — I am happy to take questions.");
}

pptx.writeFile({ fileName: path.join(__dirname, "Thesis_Defence.pptx") }).then((f) => {
  console.log("Wrote", f);
});
