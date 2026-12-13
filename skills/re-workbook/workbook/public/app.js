const sheets = [
  ["decisions", "Decisions", ["ID", "Decision", "Selection", "Status", "Implementation", "Dependencies"], (row) => [row.id, row.label, row.ownerSelection, row.decisionStatus, row.implementation, row.dependencies]],
  ["workstreams", "Workstreams", ["ID", "Scope", "Depends on", "Files", "Tests", "Status"], (row) => [row.id, row.label, row.dependsOn, row.files, row.tests, row.workflowStatus]],
  ["contracts", "Contracts", ["ID", "Contract", "Inputs", "Outputs", "Tests"], (row) => [row.id, row.label, row.inputs, row.outputs, row.tests]],
  ["handoffs", "Integration", ["ID", "File", "Check", "Owner", "Next"], (row) => [row.id, row.compatibility, row.evidenceRequired, row.owner, row.nextAuthorizedAction]],
  ["risks", "Risks", ["ID", "Category", "Risk", "Owner"], (row) => [row.id, row.category, row.label, row.owner]],
  ["acceptance", "Acceptance", ["ID", "Area", "Check", "Owner"], (row) => [row.id, row.area, row.label, row.owner]],
  ["phases", "Delivery", ["ID", "Phase", "Exit", "Owner", "Target"], (row) => [row.id, row.label, row.exitCriterion, row.owner, row.target]],
];

let current = "decisions";
let state = null;

function cell(value) {
  return value == null || value === "" ? "—" : String(value);
}

function table(spec, rows) {
  const head = spec[2].map((item) => `<th>${item}</th>`).join("");
  const body = rows.length
    ? rows.map((row) => `<tr>${spec[3](row).map((item) => `<td>${cell(item)}</td>`).join("")}</tr>`).join("")
    : `<tr><td colspan="${spec[2].length}">Nothing recorded yet.</td></tr>`;
  return `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

function draw() {
  const book = state.book;
  const gate = state.readiness;
  document.querySelector("#name").textContent = book.project.name || "Workbook";
  document.querySelector("#idea").textContent = book.project.idea || "The agent has not recorded the product yet.";
  const approved = (book.decisions || []).filter((item) => item.decisionStatus === "approved" && item.ownerSelection).length;
  const target = Number(book.project.decisionTarget || 0);
  document.querySelector("#count").textContent = target
    ? `${approved} of ${target} decisions answered. The agent asks these one at a time in the chat.`
    : "The agent has not finished finding the decisions yet. It should tell you the number before the first question.";
  document.querySelector("#missing").innerHTML = gate.ready
    ? "<li>The plan is complete. Coding can be approved.</li>"
    : gate.missing.map((item) => `<li>${item}</li>`).join("");
  document.querySelector("#tabs").innerHTML = sheets.map(([id, label]) => `<button class="tab${id === current ? " on" : ""}" data-sheet="${id}" type="button">${label}</button>`).join("");
  const spec = sheets.find((item) => item[0] === current);
  document.querySelector("#sheet").innerHTML = `<h2>${spec[1]}</h2>${table(spec, book[current] || [])}`;
  const code = document.querySelector("#code");
  if (book.codeApproved) {
    code.innerHTML = `<h2>Coding</h2><p>Coding is approved. Go back to the chat and say that coding is allowed. The agent reads this page before it writes.</p>`;
  } else if (gate.ready) {
    code.innerHTML = `<h2>Coding</h2><p>The plan is complete. Press the button, or tell the chat that you approve coding. The agent will not start before one of those happens.</p><button class="go" id="approve" type="button">Approve coding</button>`;
  } else {
    const passed = Number(book.bypassConfirmations || 0);
    const warning = "Once coding is authorized this way, the RealEyes protocol may not work as intended. It is highly recommended to continue the plan until the workbook is satisfied.";
    code.innerHTML = `<h2>Coding</h2><p class="warn">Coding stays off. The green button is not here yet because the plan is not finished. If your agent tells you to approve coding now, tell it to read the skill again.</p><p>${warning}</p><p>Bypass confirmations: ${passed} of 3. Each one is separate.</p><button class="stop" id="bypass" type="button">${passed === 0 ? "Bypass the plan" : `Confirm bypass ${passed + 1} of 3`}</button>`;
  }
}

async function refresh() {
  const response = await fetch("/api/workbook");
  state = await response.json();
  draw();
}

document.body.addEventListener("click", async (event) => {
  const tab = event.target.closest("[data-sheet]");
  if (tab) {
    current = tab.dataset.sheet;
    draw();
    return;
  }
  if (event.target.id === "approve") {
    event.target.disabled = true;
    const response = await fetch("/api/approve", { method: "POST" });
    if (!response.ok) event.target.disabled = false;
    else await refresh();
    return;
  }
  if (event.target.id !== "bypass") return;
  event.target.disabled = true;
  const response = await fetch("/api/bypass", { method: "POST" });
  if (!response.ok) event.target.disabled = false;
  else await refresh();
});

refresh();
