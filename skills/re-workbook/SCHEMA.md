# RealEyes workbook schema

The canonical plan is one `workbook.json`. Other pages, canvases, and copies display that file. They are not a second plan.

Extra notes do not replace an approved decision row. A later note can sit on `note`, `decisionNotes`, or `history`. The answered choice stays on `ownerSelection` with `decisionStatus` `approved`.

## Required for `readiness()`

These fields must be present and filled before `/api/approve` succeeds, unless the three bypass confirmations have already set `codeApproved`.

### `project`

| Field | Rule |
| --- | --- |
| `name` | Product name. |
| `idea` | What the product is for. |
| `mode` | `new` or `rebuild`. |
| `source` | Rebuild location, or empty for a new project. |
| `decisionTarget` | Inventory size. Must be at least 20. |
| `lifecycle` | `discovery` until coding is approved, then `executing`. |
| `host` | Where this workbook lives, and later the published product host if there is one. |

### `decisions[]`

Each answered row needs `id`, `label`, `ownerSelection`, `decisionStatus` `approved`, `implementation`, and `dependencies`. The answered count must match `decisionTarget`.

### `workstreams[]`

At least one row. Each needs `owner`, `decision`, `nextAction`, `files`, `tests`, and `dependsOn`. One workstream must have `dependsOn` `none`. `files` is a path. `tests` is a check in the running product.

### `contracts[]`

At least one per workstream. Each needs `owner`, `inputs`, `outputs`, `authority`, `tests`, `consumers`, and `changeProtocol`.

### `handoffs[]`

At least one per workstream. Each needs `compatibility`, `evidenceRequired`, `owner`, and `nextAuthorizedAction`.

### `risks[]`, `acceptance[]`, `phases[]`

Each list needs at least one row. Risks need `category`, `owner`, and `nextReview`. Acceptance needs `area`, `owner`, and `priority`. Phases need `exitCriterion`, `owner`, and `target`.

### Gate fields

| Field | Rule |
| --- | --- |
| `codeApproved` | False until `/api/approve` or the third `/api/bypass`. Editing the JSON does not stick if the plan is unfinished. |
| `bypassConfirmations` | 0 to 3. Each POST `/api/bypass` adds one. |

## Optional fields the page may show

| Field | Where | Meaning |
| --- | --- | --- |
| `progressStatus` | Every tracked row | `open`, `done`, or `deferred`. Planning answers stay on `decisionStatus`. |
| `workflowStatus` | Workstreams | Older planning status. The page uses `progressStatus` for shipped work. |
| `recommended` | Decisions | The agent's recommended option. |
| `reason` | Decisions | Why that option fits. |
| `brief` | Decisions | Short restatement of the question. |
| `options` | Decisions | Object with `A`, `B`, `C`, and `Custom`. |
| `note` | Decisions | Later note. Does not replace the approved row. |
| `decisionNotes` | Workbook root | Extra notes that are not decision rows. |
| `id`, `label` | Rows | Display identity and title. |

## History event

```json
{ "id": "CH-001", "event": "code-approved", "at": "2026-12-31T16:00:00.000Z", "note": "optional" }
```

`id` is `CH-` plus a three-digit count. `event` names what happened. `at` is an ISO timestamp. `note` is optional.

## Progress

Keep `decisionStatus` as the planning answer. After coding is approved, set `progressStatus` on decisions, workstreams, contracts, handoffs, risks, acceptance, and phases.

- Mark a row `done` only when the named check passes in the running product.
- If the delivery plan names a public host, that check is on the host.
- Show green only for `done`. Leave `open` and `deferred` unmarked.
- Still-open counts every tracked row that is not `done`. Deferred rows are included, and the page says so.
