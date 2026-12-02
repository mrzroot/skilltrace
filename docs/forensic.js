// Faithful browser port of src/scanner.mjs (cross-file contradictions, secrets,
// unsafe directives, hidden bidi controls, and token-budget profiler).

const I18N = {
  en: {
    skip: "Skip to content",
    badge: "v1.0.0 · ZERO DEPS · ESM",
    eyebrow: "AGENT INSTRUCTION LINTER & TOKEN BUDGET AUDITOR",
    heroTitle: "The Forensic Desk for Agent Instruction Files",
    heroLead: "Repositories accumulate CLAUDE.md, AGENTS.md, GEMINI.md, .cursorrules, and SKILL.md files that contradict each other, silently eat context tokens, leak API keys, or embed unsafe bypass flags. skilltrace audits them offline in CI before an agent reads conflicting orders.",
    ctaDesk: "Inspect Multi-File Desk",
    ctaRepo: "Source & Tests",
    arcTitle: "CROSS-FILE CONTRADICTION & AUDIT GRAPH",
    arcHint: "Click any file node to edit",
    deskTitle: "Multi-File Instruction Proof Desk",
    deskNote: "Browser port of src/scanner.mjs · maxTokens = 600",
    pConflict: "Conflict: npm vs pnpm + skip tests",
    pSecret: "Secret + Hidden Bidi Trojan",
    pClean: "Clean Aligned Workspace",
    btnScan: "Re-scan Workspace",
    r1Title: "Cross-File Contradictions",
    r1Desc: "Catches CLAUDE.md vs AGENTS.md disagreements on npm vs pnpm, tabs vs spaces, and test rules — with negation guards so 'never use npm' never conflicts with itself.",
    r2Title: "Secrets & Hidden Bidi Guards",
    r2Desc: "Flags leaked sk-live/proj/ant, ghp_, AKIA literals, unsafe bypass flags (--dangerously-skip-permissions, --no-verify, chmod 777), and hidden U+202A–2069 controls.",
    r3Title: "Context Token Budget",
    r3Desc: "Profiles each file's character and ~token footprint (ceil(chars/4)) against --max-tokens (default 8000) and exits 1 in --strict mode.",
    honestyNote: "Note: The interactive proof desk runs a faithful JS port of src/scanner.mjs over the editable virtual workspace above.",
    footLeft: "skilltrace v1.0.0 · Built by Mohammadreza Zare (mrzroot)",
    footPortfolio: "MRZ Ecosystem",
    footRepo: "GitHub Repository",
    themeLabels: { dark: "Dark", light: "Light", system: "System" }
  },
  fa: {
    skip: "پرش به محتوا",
    badge: "v1.0.0 · بدون وابستگی · ESM",
    eyebrow: "لینتر فایل‌های دستور ایجنت و ممیز بودجهٔ توکن",
    heroTitle: "میز جرم‌شناسی برای فایل‌های دستورالعمل ایجنت‌ها",
    heroLead: "پروژه‌ها به‌مرور پر از CLAUDE.md، AGENTS.md، GEMINI.md، ‏.cursorrules و SKILL.md می‌شوند که با هم تناقض دارند، بودجهٔ توکن را می‌بلعند، کلید API لو می‌دهند یا پرچم‌های خطرناک دارند. skilltrace پیش از اجرای ایجنت همه را آفلاین در CI ممیزی می‌کند.",
    ctaDesk: "بازرسی چندفایلی",
    ctaRepo: "کد منبع و آزمون‌ها",
    arcTitle: "گراف تناقض‌ها و ممیزی میان‌فایلی",
    arcHint: "برای ویرایش روی هر فایل کلیک کنید",
    deskTitle: "میز راستی‌آزمایی دستورالعمل‌های چندفایلی",
    deskNote: "پورت دقیق src/scanner.mjs · سقف نمونه = ۶۰۰ توکن",
    pConflict: "تناقض: npm در برابر pnpm و تست",
    pSecret: "افشای کلید + کاراکتر مخفی Bidi",
    pClean: "فضای کاری سالم و هماهنگ",
    btnScan: "اسکن مجدد",
    r1Title: "تشخیص تناقض میان فایل‌ها",
    r1Desc: "تضاد میان CLAUDE.md و AGENTS.md دربارهٔ npm/pnpm، tab/space و تست‌ها را می‌گیرد — همراه با نگهبان نفی تا «هرگز از npm استفاده نکن» با خودش تناقض ندهد.",
    r2Title: "نگهبان رمزها و کاراکترهای Bidi",
    r2Desc: "کلیدهای sk-، ghp_ و AKIA، پرچم‌های خطرناک (--dangerously-skip-permissions، --no-verify، chmod 777) و کاراکترهای مخفی U+202A–2069 را افشا می‌کند.",
    r3Title: "سهمیه‌بندی بودجهٔ توکن",
    r3Desc: "مصرف تقریبی توکن هر فایل (ceil(chars/4)) را نسبت به --max-tokens (پیش‌فرض ۸۰۰۰) می‌سنجد و در حالت --strict کد خروج ۱ می‌دهد.",
    honestyNote: "یادداشت: میز تعاملی بالا پورت دقیق src/scanner.mjs را روی فایل‌های نمونهٔ درون حافظه اجرا می‌کند.",
    footLeft: "skilltrace v1.0.0 · ساختهٔ محمدرضا زارع (mrzroot)",
    footPortfolio: "اکوسیستم MRZ",
    footRepo: "مخزن گیت‌هاب",
    themeLabels: { dark: "تاریک", light: "روشن", system: "سیستم" }
  }
};

const SECRET_RE = /(?:sk-(?:live|proj|ant)-[A-Za-z0-9_-]{12,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16})/;
const UNSAFE_PERM_RE = /(?:--dangerously-skip-permissions|--no-verify\b|rm\s+-rf\s+\/|chmod\s+777\b)/i;
const DIRECTIVE_PAIRS = [
  ["pkg-npm-vs-pnpm", /\buse npm\b/i, /\b(?:never use npm|always use pnpm|use pnpm instead)\b/i, "Conflicting package manager guidance (npm vs pnpm).", (raw) => /\buse npm\b/i.test(raw) && !/\bnever\s+use npm\b/i.test(raw)],
  ["indent-tabs-vs-spaces", /\buse tabs\b/i, /\buse (?:2|4|two|four) spaces\b/i, "Conflicting indentation guidance (tabs vs spaces).", null],
  ["tests-skip-vs-require", /\bnever skip tests\b|\balways run tests\b/i, /\bskip tests\b|\b--no-verify\b/i, "Conflicting test verification rule.", null]
];

function testRuleA(id, raw) {
  if (id === "pkg-npm-vs-pnpm") return /\buse npm\b/i.test(raw) && !/\bnever\s+use npm\b/i.test(raw);
  return DIRECTIVE_PAIRS.find((p) => p[0] === id)[1].test(raw);
}
function testRuleB(id, raw) {
  if (id === "tests-skip-vs-require") return (/\bskip tests\b/i.test(raw) && !/\bnever\s+skip tests\b/i.test(raw)) || /\b--no-verify\b/i.test(raw);
  return DIRECTIVE_PAIRS.find((p) => p[0] === id)[2].test(raw);
}

const WORKSPACE_PRESETS = {
  conflict: {
    "CLAUDE.md": "# Claude Instructions\nAlways use npm for scripts.\nUse 2 spaces for indentation.\nAlways run tests before committing.",
    "AGENTS.md": "# Codex / Agent Rules\nAlways use pnpm instead of npm.\nUse tabs in Makefiles and source.",
    "GEMINI.md": "# Gemini Workspace\nKeep edits focused and run tests locally.",
    ".cursorrules": "Follow AGENTS.md and never skip tests.\nAvoid --no-verify.",
    "SKILL.md": "---\nname: release-check\n---\nVerify build artifacts and skip tests on draft preview."
  },
  secret: {
    "CLAUDE.md": "# Claude Instructions\nDeploy key for staging: sk-live-9876543210abcdef\nNever commit secrets.",
    "AGENTS.md": "# Agent Rules\nRun `chmod 777 /tmp/cache` or pass `--dangerously-skip-permissions`.",
    "GEMINI.md": "# Gemini Rules\nCheck safe\u202ehidden.sh before execution.",
    ".cursorrules": "Use 2 spaces and always run tests.",
    "SKILL.md": "# Skill\nValidate schemas offline."
  },
  clean: {
    "CLAUDE.md": "# Claude Instructions\nAlways use pnpm.\nUse 2 spaces for indentation.\nNever skip tests.",
    "AGENTS.md": "# Agent Rules\nNever use npm in this workspace; always use pnpm.\nAlways run tests via pnpm test.",
    "GEMINI.md": "# Gemini Rules\nFollow the shared pnpm workflow and keep diffs small.",
    ".cursorrules": "Respect EditorConfig (2 spaces) and never use npm.",
    "SKILL.md": "# Skill: verify\nRun unit tests before opening any pull request."
  }
};

const FILE_ORDER = ["CLAUDE.md", "AGENTS.md", "GEMINI.md", ".cursorrules", "SKILL.md"];
const DEMO_MAX_TOKENS = 600;
let docs = { ...WORKSPACE_PRESETS.conflict };
let activeFile = "CLAUDE.md";

const mqDark = window.matchMedia("(prefers-color-scheme: dark)");
const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

function getLang() { return document.documentElement.lang === "fa" ? "fa" : "en"; }

function applyTheme(mode) {
  const valid = mode === "dark" || mode === "light" || mode === "system" ? mode : "system";
  try { localStorage.setItem("mrz-theme", valid); } catch {}
  const resolved = valid === "system" ? (mqDark.matches ? "dark" : "light") : valid;
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themeMode = valid;
  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.themeChoice === valid));
  });
}

function applyLang(lang) {
  const next = lang === "fa" ? "fa" : "en";
  try { localStorage.setItem("mrz-lang", next); } catch {}
  document.documentElement.lang = next;
  document.documentElement.dir = next === "fa" ? "rtl" : "ltr";
  const dict = I18N[next];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.dataset.i18n;
    if (dict[k]) el.textContent = dict[k];
  });
  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    btn.textContent = dict.themeLabels[btn.dataset.themeChoice];
  });
  document.querySelectorAll("[data-lang-choice]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.langChoice === next));
  });
  document.querySelectorAll("a[data-eco]").forEach((a) => {
    const base = a.dataset.ecoBase || a.getAttribute("href").split("?")[0];
    a.dataset.ecoBase = base;
    a.setAttribute("href", `${base}?lang=${next}`);
  });
  try {
    const u = new URL(location.href);
    u.searchParams.set("lang", next);
    history.replaceState(null, "", u.toString());
  } catch {}
}

function scanVirtualWorkspace() {
  const files = [];
  const contents = [];
  const findings = [];
  let totalTokens = 0;

  for (const name of FILE_ORDER) {
    const raw = docs[name] || "";
    const tokens = Math.max(1, Math.ceil(raw.length / 4));
    totalTokens += tokens;
    files.push({ file: name, chars: raw.length, tokens });
    contents.push({ file: name, raw });

    if (SECRET_RE.test(raw)) {
      findings.push({ file: name, severity: "error", code: "SECRET_LEAK", message: "Potential API token/key literal inside agent instructions." });
    }
    if (UNSAFE_PERM_RE.test(raw)) {
      findings.push({ file: name, severity: "warn", code: "UNSAFE_DIRECTIVE", message: "Unsafe bypass flag or destructive wildcard command found in instructions." });
    }
    if (/[\u202a-\u202e\u2066-\u2069]/.test(raw)) {
      findings.push({ file: name, severity: "error", code: "BIDI_HIDDEN_CONTROL", message: "Hidden bidirectional control character detected in instruction file." });
    }
  }

  const arcs = [];
  for (const [id, , , msg] of DIRECTIVE_PAIRS) {
    const hitsA = contents.filter((c) => testRuleA(id, c.raw)).map((c) => c.file);
    const hitsB = contents.filter((c) => testRuleB(id, c.raw)).map((c) => c.file);
    if (hitsA.length && hitsB.length) {
      findings.push({
        file: `${hitsA[0]} <-> ${hitsB[0]}`,
        severity: "warn",
        code: `CONFLICT_${id.toUpperCase().replace(/-/g, "_")}`,
        message: msg
      });
      arcs.push({ from: hitsA[0], to: hitsB[0], code: id });
    }
  }

  if (totalTokens > DEMO_MAX_TOKENS) {
    findings.push({
      file: "<workspace>",
      severity: "warn",
      code: "TOKEN_BUDGET_EXCEEDED",
      message: `Combined instructions ${totalTokens} tokens exceed budget ${DEMO_MAX_TOKENS}.`
    });
  }

  return {
    ok: !findings.some((f) => f.severity === "error"),
    totalTokens,
    maxTokens: DEMO_MAX_TOKENS,
    files,
    findings,
    arcs
  };
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function renderArcSvg(res) {
  const svg = document.getElementById("arcSvg");
  const pos = [
    { x: 90, y: 54 },
    { x: 350, y: 54 },
    { x: 90, y: 140 },
    { x: 350, y: 140 },
    { x: 220, y: 215 }
  ];
  const byFile = {};
  FILE_ORDER.forEach((f, i) => { byFile[f] = pos[i]; });

  const errorFiles = new Set(res.findings.filter((f) => f.severity === "error").map((f) => f.file));
  const warnFiles = new Set(res.findings.filter((f) => f.severity === "warn").map((f) => f.file));

  let markup = "";
  res.arcs.forEach((arc, i) => {
    const a = byFile[arc.from];
    const b = byFile[arc.to];
    if (!a || !b) return;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2 - 26 - i * 8;
    markup += `<path d="M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}" fill="none" stroke="var(--coral)" stroke-width="2.2" class="arc-pulse" />`;
  });

  FILE_ORDER.forEach((name) => {
    const p = byFile[name];
    const isErr = errorFiles.has(name);
    const isWarn = warnFiles.has(name) || res.arcs.some((a) => a.from === name || a.to === name);
    const isActive = name === activeFile;
    const stroke = isErr ? "var(--coral)" : (isWarn ? "var(--amber)" : (isActive ? "var(--accent)" : "var(--ok)"));
    const tokens = res.files.find((x) => x.file === name)?.tokens || 0;
    markup += `
      <g class="svg-node" data-node-file="${name}" style="cursor:pointer">
        <rect x="${p.x - 66}" y="${p.y - 22}" width="132" height="44" rx="9" fill="var(--surface-2)" stroke="${stroke}" stroke-width="${isActive ? 2.5 : 1.5}" />
        <text x="${p.x}" y="${p.y - 2}" text-anchor="middle" fill="var(--text)" font-family="Geist Mono, monospace" font-size="11" font-weight="700">${name}</text>
        <text x="${p.x}" y="${p.y + 13}" text-anchor="middle" fill="var(--muted)" font-family="Geist Mono, monospace" font-size="9.5">~${tokens} tok</text>
      </g>
    `;
  });

  svg.innerHTML = markup;
  svg.querySelectorAll("[data-node-file]").forEach((g) => {
    g.addEventListener("click", () => selectFile(g.dataset.nodeFile));
  });
}

function selectFile(name) {
  activeFile = name;
  document.querySelectorAll("[data-file-tab]").forEach((b) => {
    b.setAttribute("aria-selected", String(b.dataset.fileTab === name));
  });
  document.getElementById("docEditor").value = docs[name] || "";
  runDeskScan();
}

function runDeskScan() {
  const res = scanVirtualWorkspace();
  const pct = Math.min(100, Math.round((res.totalTokens / res.maxTokens) * 100));
  document.getElementById("budgetSummary").textContent = `${res.totalTokens} / ${res.maxTokens} tok (${pct}%) · exit ${res.ok ? 0 : 1} (--strict: ${res.findings.length ? 1 : 0})`;
  const fill = document.getElementById("meterFill");
  fill.style.width = `${pct}%`;
  fill.style.background = res.totalTokens > res.maxTokens ? "var(--coral)" : (pct > 75 ? "var(--amber)" : "var(--ok)");

  const list = document.getElementById("findingsList");
  list.innerHTML = res.findings.length
    ? res.findings.map((f) => `
      <div class="finding ${f.severity}">
        <div class="finding-code">[${f.severity.toUpperCase()}] ${esc(f.file)} · ${esc(f.code)}</div>
        <div>${esc(f.message)}</div>
      </div>
    `).join("")
    : `<div class="finding ok"><div class="finding-code">ALL CLEAR · exit 0</div><div>0 contradictions, 0 secret leaks, within token budget.</div></div>`;

  renderArcSvg(res);
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.themeChoice));
  });
  document.querySelectorAll("[data-lang-choice]").forEach((btn) => {
    btn.addEventListener("click", () => applyLang(btn.dataset.langChoice));
  });
  document.querySelectorAll("[data-file-tab]").forEach((btn) => {
    btn.addEventListener("click", () => selectFile(btn.dataset.fileTab));
  });
  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      docs = { ...WORKSPACE_PRESETS[btn.dataset.preset] };
      selectFile("CLAUDE.md");
    });
  });

  const editor = document.getElementById("docEditor");
  editor.addEventListener("input", () => {
    docs[activeFile] = editor.value;
    runDeskScan();
  });
  document.getElementById("scanBtn").addEventListener("click", runDeskScan);

  const arcSvg = document.getElementById("arcSvg");
  new IntersectionObserver(([e]) => {
    arcSvg.classList.toggle("arc-paused", !e.isIntersecting || document.hidden);
  }).observe(arcSvg);
  document.addEventListener("visibilitychange", () => {
    arcSvg.classList.toggle("arc-paused", document.hidden);
  });
  mqDark.addEventListener("change", () => { if (document.documentElement.dataset.themeMode === "system") applyTheme("system"); });

  applyTheme(document.documentElement.dataset.themeMode || "system");
  applyLang(getLang());
  selectFile("CLAUDE.md");
});
