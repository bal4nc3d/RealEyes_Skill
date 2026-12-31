# RealEyes

<p align="center"><img src="logo.jpg" alt="RealEyes" width="160"></p>

RealEyes is an agent skill. It builds a project plan with you before any code runs. You decide what the product is for. The agent decides how to build it. Coding starts only after you approve the finished workbook.

The public name is **RealEyes**. Type **`re-workbook`** to start. That command is the skill folder name, not a second product name.

This repository is the skill. A working install needs `SKILL.md` and the `workbook/` folder beside it.

## What you get

- A workbook the agent keeps where you choose.
- At least 20 purpose decisions, asked one at a time, each with a recommendation.
- A green **Approve coding** button that stays off until the plan is complete.
- After approval, green rows only for work whose named check passed in the running product.

The blank workbook is `skills/re-workbook/workbook/`. A small invented example is in [`examples/desk-plant/`](examples/desk-plant/). The schema is [`skills/re-workbook/SCHEMA.md`](skills/re-workbook/SCHEMA.md).

<p align="center"><img src="examples/screenshots/empty-workbook.png" alt="Empty RealEyes workbook" width="720"></p>

<p align="center"><img src="examples/screenshots/desk-plant-plan.png" alt="Invented Desk Plant example workbook" width="720"></p>

## Install

The real skill is `skills/re-workbook/` in this repository. Copy that whole folder. The copy must include `SKILL.md` and `workbook/` beside it.

If the installed `SKILL.md` is a placeholder, such as "Describe when Agent should use this skill," reject that copy and clone this repository instead. A stub is not RealEyes.

### Cursor personal skill

1. Copy `skills/re-workbook` to `~/.cursor/skills/re-workbook`.
2. Confirm the copy contains `SKILL.md` and `workbook/`.
3. Quit Cursor and open it again.
4. In a new chat, type `re-workbook`. The agent asks where the workbook should live before any product question.

Cursor publishes a personal skill from `~/.cursor/skills/`.

### Cursor project skill

Keep this repository as the project, or copy `skills/re-workbook` into the project's skill folder the host documents. The folder still needs `SKILL.md` and `workbook/` together.

### Claude Code

1. Copy `skills/re-workbook` to `~/.claude/skills/re-workbook`.
2. Confirm `SKILL.md` and `workbook/` are both there.
3. Start a new session and type `re-workbook`.

This repository also includes `.claude-plugin/plugin.json` and a link at `.claude/skills/re-workbook`, so Claude Code can see the skill when this repo is the project.

### Claude zip upload

1. Download [`dist/re-workbook.zip`](dist/re-workbook.zip). The zip contains the `re-workbook` folder, with `SKILL.md` one level down.
2. Open **Customize → Skills**, or **Plugins**, and upload that zip.
3. Type `re-workbook`.

The zip stays on the default branch until a GitHub Release can carry it as an asset.

## First run

1. Type `re-workbook`.
2. Say where the workbook should live.
3. Open the address the agent gives you. That page is the workbook. A JSON path is not the workbook UI.
4. Answer one decision at a time in the chat.
5. Approve coding only when the green button is available, or say in the chat that you approve.

The workbook server is a small Node program with no packages. From the copied `workbook/` folder, run `node server.mjs`. Node 18 or newer is enough. The page is at `http://127.0.0.1:4173` unless `PORT` is set.

## Coding gate

`/api/approve` refuses until the plan is complete. Editing `codeApproved` in the JSON does not stick if the plan is unfinished. A bypass asks for three separate yeses.

After approval, a published host is done only when the named live checks pass. Publishing the page is not the check.

## License

RealEyes Skill License 1.0. See [`LICENSE`](LICENSE). You may use, change, and fork the skill, including to plan a product you sell. You may not sell the skill itself, or charge for access to it, without prior written consent from bal4nc3d. The credit to bal4nc3d stays. GitHub labels this custom license as Other.

## Maintainers

Marketplace submit steps, skill-change notes, and the files that must stay together are in [`CONTRIBUTING.md`](CONTRIBUTING.md).
