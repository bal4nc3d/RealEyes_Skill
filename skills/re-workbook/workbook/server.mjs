import { createServer } from "node:http";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const dataPath = join(root, "workbook.json");
const publicDir = join(root, "public");
const port = Number(process.env.PORT || 4173);

const PROGRESS_SHEETS = ["decisions", "workstreams", "contracts", "handoffs", "risks", "acceptance", "phases"];

function blank() {
  return {
    project: { name: "", idea: "", mode: "", source: "", decisionTarget: 0, lifecycle: "discovery", host: "" },
    decisions: [],
    workstreams: [],
    contracts: [],
    handoffs: [],
    risks: [],
    acceptance: [],
    phases: [],
    history: [],
    codeApproved: false,
    bypassConfirmations: 0,
  };
}

function load() {
  if (!existsSync(dataPath)) writeFileSync(dataPath, JSON.stringify(blank(), null, 2));
  const book = { ...blank(), ...JSON.parse(readFileSync(dataPath, "utf8")) };
  book.bypassConfirmations = Number(book.bypassConfirmations || 0);
  const premature = Boolean(book.codeApproved) && !readiness(book).ready && book.bypassConfirmations < 3;
  if (premature) {
    book.codeApproved = false;
    save(book);
  }
  return book;
}

function save(book) {
  writeFileSync(dataPath, JSON.stringify(book, null, 2));
}

function filled(record, fields) {
  return fields.every((field) => String(record[field] ?? "").trim());
}

export function readiness(book) {
  const missing = [];
  const target = Number(book.project?.decisionTarget ?? 0);
  const decisions = Array.isArray(book.decisions) ? book.decisions : [];
  const approved = decisions.filter((item) => item.decisionStatus === "approved" && String(item.ownerSelection ?? "").trim());
  if (target < 20) missing.push("Decision count. The agent must name at least 20 real decisions before asking.");
  if (approved.length < target) missing.push(`Decisions answered ${approved.length} of ${target}`);
  if (approved.length > 0 && !approved.every((item) => filled(item, ["implementation", "dependencies"]))) missing.push("Decision implementation and dependencies");
  const streams = book.workstreams ?? [];
  const contracts = book.contracts ?? [];
  const gates = book.handoffs ?? [];
  if (streams.length === 0) missing.push("Workstreams");
  else if (!streams.every((item) => filled(item, ["owner", "decision", "nextAction", "files", "tests", "dependsOn"]))) missing.push("Workstream owner, decision, next action, files, tests, and dependsOn");
  else if (!streams.some((item) => String(item.dependsOn ?? "").trim().toLowerCase() === "none")) missing.push("One workstream must depend on none");
  if (contracts.length < Math.max(streams.length, 1)) missing.push("Contracts");
  else if (!contracts.every((item) => filled(item, ["owner", "inputs", "outputs", "authority", "tests", "consumers", "changeProtocol"]))) missing.push("Contract columns");
  if (gates.length < Math.max(streams.length, 1)) missing.push("Integration");
  else if (!gates.every((item) => filled(item, ["compatibility", "evidenceRequired", "owner", "nextAuthorizedAction"]))) missing.push("Integration columns");
  if (!(book.risks ?? []).length || !(book.risks ?? []).every((item) => filled(item, ["category", "owner", "nextReview"]))) missing.push("Risks");
  if (!(book.acceptance ?? []).length || !(book.acceptance ?? []).every((item) => filled(item, ["area", "owner", "priority"]))) missing.push("Acceptance");
  if (!(book.phases ?? []).length || !(book.phases ?? []).every((item) => filled(item, ["exitCriterion", "owner", "target"]))) missing.push("Delivery Plan");
  return { ready: missing.length === 0, missing };
}

export function progress(book) {
  const rows = PROGRESS_SHEETS.flatMap((sheet) => (Array.isArray(book[sheet]) ? book[sheet] : []));
  const done = rows.filter((row) => String(row.progressStatus ?? "").trim() === "done").length;
  const deferred = rows.filter((row) => String(row.progressStatus ?? "").trim() === "deferred").length;
  const open = rows.filter((row) => String(row.progressStatus ?? "").trim() === "open").length;
  const unmarked = rows.length - done - deferred - open;
  const stillOpen = rows.length - done;
  return {
    tracked: rows.length,
    done,
    open,
    deferred,
    unmarked,
    stillOpen,
    deferredIncluded: true,
    summary: stillOpen === 0
      ? "0 still open. Deferred rows are included in this count."
      : `${stillOpen} still open, including ${deferred} deferred. Deferred rows are included in this count.`,
  };
}

function send(response, status, body, type = "application/json") {
  response.writeHead(status, { "content-type": type, "cache-control": "no-store" });
  if (Buffer.isBuffer(body) || typeof body === "string") response.end(body);
  else response.end(JSON.stringify(body));
}

function serveStatic(response, url) {
  const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  const path = join(publicDir, file);
  if (!path.startsWith(publicDir) || !existsSync(path)) return send(response, 404, "Not found", "text/plain");
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
  send(response, 200, readFileSync(path), types[extname(path)] || "text/plain");
}

const server = createServer((request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);
  if (request.method === "GET" && url.pathname === "/api/workbook") {
    const book = load();
    return send(response, 200, { book, readiness: readiness(book), progress: progress(book) });
  }
  if (request.method === "POST" && url.pathname === "/api/approve") {
    const book = load();
    const gate = readiness(book);
    if (!gate.ready) return send(response, 409, { approved: false, readiness: gate });
    book.codeApproved = true;
    book.project.lifecycle = "executing";
    book.history.push({ id: `CH-${String(book.history.length + 1).padStart(3, "0")}`, event: "code-approved", at: new Date().toISOString() });
    save(book);
    return send(response, 200, { approved: true, readiness: gate, progress: progress(book) });
  }
  if (request.method === "POST" && url.pathname === "/api/bypass") {
    const book = load();
    const next = Number(book.bypassConfirmations || 0) + 1;
    if (next > 3) return send(response, 200, { approved: true, bypassConfirmations: 3 });
    book.bypassConfirmations = next;
    if (next === 3) {
      book.codeApproved = true;
      book.project.lifecycle = "executing";
      book.history.push({ id: `CH-${String(book.history.length + 1).padStart(3, "0")}`, event: "code-bypassed", at: new Date().toISOString() });
    }
    save(book);
    return send(response, 200, { approved: next === 3, bypassConfirmations: next, readiness: readiness(book), progress: progress(book) });
  }
  if (request.method === "GET") return serveStatic(response, url);
  send(response, 404, "Not found", "text/plain");
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.listen(port, "0.0.0.0", () => {
    console.log(`RealEyes workbook at http://127.0.0.1:${port}`);
  });
}
