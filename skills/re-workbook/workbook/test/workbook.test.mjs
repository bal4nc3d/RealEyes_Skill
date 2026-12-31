import { createServer } from "node:http";
import { mkdtempSync, readFileSync, writeFileSync, cpSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawn } from "node:child_process";
import test from "node:test";
import assert from "node:assert/strict";

const here = dirname(fileURLToPath(import.meta.url));
const workbookRoot = join(here, "..");

function filledBook() {
  const decisions = Array.from({ length: 20 }, (_, index) => ({
    id: `D-${String(index + 1).padStart(3, "0")}`,
    label: `Decision ${index + 1}`,
    ownerSelection: "A",
    decisionStatus: "approved",
    implementation: "Build the chosen purpose.",
    dependencies: "none",
    progressStatus: index === 0 ? "done" : index === 1 ? "deferred" : "open",
  }));
  return {
    project: { name: "Example", idea: "A filled plan.", mode: "new", source: "", decisionTarget: 20, lifecycle: "discovery", host: "" },
    decisions,
    workstreams: [{ id: "W-01", label: "One stream", owner: "builder", decision: "D-001", nextAction: "Build it.", files: "app", tests: "The named check passes.", dependsOn: "none", progressStatus: "open" }],
    contracts: [{ id: "C-01", label: "One contract", owner: "builder", inputs: "in", outputs: "out", authority: "file", tests: "check", consumers: "owner", changeProtocol: "change together", progressStatus: "open" }],
    handoffs: [{ id: "I-01", compatibility: "file", evidenceRequired: "the check passes", owner: "builder", nextAuthorizedAction: "continue", progressStatus: "open" }],
    risks: [{ id: "R-01", category: "scope", label: "risk", owner: "builder", nextReview: "later", progressStatus: "deferred" }],
    acceptance: [{ id: "A-01", area: "job", label: "check", owner: "builder", priority: "must", progressStatus: "open" }],
    phases: [{ id: "P-01", label: "phase", exitCriterion: "done", owner: "builder", target: "first", progressStatus: "open" }],
    history: [],
    codeApproved: false,
    bypassConfirmations: 0,
  };
}

test("a blank workbook is not ready", async () => {
  const { readiness } = await import(pathToFileURL(join(workbookRoot, "server.mjs")).href);
  const blank = JSON.parse(readFileSync(join(workbookRoot, "workbook.json"), "utf8"));
  const gate = readiness(blank);
  assert.equal(gate.ready, false);
  assert.ok(gate.missing.length > 0);
});

test("a filled workbook is ready", async () => {
  const { readiness } = await import(pathToFileURL(join(workbookRoot, "server.mjs")).href);
  assert.equal(readiness(filledBook()).ready, true);
});

test("still-open includes deferred rows", async () => {
  const { progress } = await import(pathToFileURL(join(workbookRoot, "server.mjs")).href);
  const marks = progress(filledBook());
  assert.equal(marks.deferredIncluded, true);
  assert.equal(marks.done, 1);
  assert.equal(marks.deferred, 2);
  assert.equal(marks.stillOpen, marks.tracked - 1);
  assert.match(marks.summary, /deferred/);
});

test("approve refuses an unfinished plan and accepts a finished one", async () => {
  const dir = mkdtempSync(join(tmpdir(), "realeyes-"));
  cpSync(workbookRoot, dir, { recursive: true });
  writeFileSync(join(dir, "workbook.json"), JSON.stringify({
    project: { name: "", idea: "", mode: "", source: "", decisionTarget: 0, lifecycle: "discovery", host: "" },
    decisions: [], workstreams: [], contracts: [], handoffs: [], risks: [], acceptance: [], phases: [], history: [],
    codeApproved: true, bypassConfirmations: 0,
  }, null, 2));
  const port = 4174;
  const child = spawn(process.execPath, ["server.mjs"], { cwd: dir, env: { ...process.env, PORT: String(port) }, stdio: "ignore" });
  try {
    await waitFor(`http://127.0.0.1:${port}/api/workbook`);
    const refused = await fetch(`http://127.0.0.1:${port}/api/approve`, { method: "POST" });
    assert.equal(refused.status, 409);
    const afterRefuse = await (await fetch(`http://127.0.0.1:${port}/api/workbook`)).json();
    assert.equal(afterRefuse.book.codeApproved, false);

    writeFileSync(join(dir, "workbook.json"), JSON.stringify(filledBook(), null, 2));
    const before = readFileSync(join(dir, "workbook.json"), "utf8");
    await fetch(`http://127.0.0.1:${port}/api/workbook`);
    assert.equal(readFileSync(join(dir, "workbook.json"), "utf8"), before);

    const approved = await fetch(`http://127.0.0.1:${port}/api/approve`, { method: "POST" });
    assert.equal(approved.status, 200);
    const body = await approved.json();
    assert.equal(body.approved, true);
  } finally {
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
});

async function waitFor(url) {
  for (let i = 0; i < 40; i += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error(`server did not start: ${url}`);
}
