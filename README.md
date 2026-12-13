# RealEyes skill

<p align="center"><img src="logo.jpg" alt="RealEyes" width="280"></p>

This is the agent-skill version of RealEyes. It is not the hosted RealEyes site, and it does not change that project.

An agent reads this skill, builds the workbook where the user wants it, and runs the planning protocol in the same chat. The user types `re-workbook`. They do not copy a prompt back and forth.

The user decides what the product is for. The agent decides how to build it. The agent has to name every purpose decision it can find, at least 20 for a simple product and 50 to 100 when the product remembers data or serves more than one person, and then ask them one at a time. Coding stays off until the workbook's green button is available and the user approves it there or in the chat.

## Test it as your own skill first

Do this before the marketplace form.

1. Copy the folder `skills/re-workbook` to `~/.cursor/skills/re-workbook` on your computer. The copy must include `SKILL.md` and the `workbook` folder beside it.
2. Quit Cursor and open it again.
3. Open **Customize → Skills**. `re-workbook` should be listed as a personal skill.
4. In a new chat, type `re-workbook`. The agent should ask where to put the workbook before it asks about the product.
5. If it is not listed, the folder name or `SKILL.md` is in the wrong place. Cursor only publishes a skill from `~/.cursor/skills/`.

The **Publish** button on that personal skill shares it with your team only. It does not put it on the public marketplace.

## Use it in Claude

The same skill folder works. Claude does not read the Cursor plugin file.

Claude Code, on your computer:

1. Copy `skills/re-workbook` to `~/.claude/skills/re-workbook`. The copy must include `SKILL.md` and the `workbook` folder.
2. Start a new Claude Code session.
3. Type `re-workbook`.

This repository also includes `.claude-plugin/plugin.json` and a link at `.claude/skills/re-workbook`, so Claude Code can see the skill when this repo is the project.

Claude in the browser or desktop app:

1. Download [dist/re-workbook.zip](https://github.com/bal4nc3d/RealEyes_Skill/blob/main/dist/re-workbook.zip). The zip contains the `re-workbook` folder, with `SKILL.md` one level down.
2. Open **Customize → Skills**, or **Plugins**, and upload that zip.
3. Turn on code execution if Claude asks for it. In a new chat, type `re-workbook`.

If that Claude cannot run a server on your computer, it still keeps the workbook file and gives you the folder. The decision count and the approval rule stay the same.

## License

The license is `LICENSE`. You may use the skill, change it, and fork it, including to plan a product you sell. You may not sell the skill itself, or charge for access to it, without prior written consent from bal4nc3d. The credit to bal4nc3d stays. A contribution is accepted under that same license. Cursor and Claude may list the skill on their public skill pages.

## Submit it when the test works

The plugin manifest is `.cursor-plugin/plugin.json`. The skill it ships is `skills/re-workbook/`.

When you are satisfied, submit the repository at [cursor.com/marketplace/publish](https://cursor.com/marketplace/publish). Cursor reviews it by hand. It appears in the Customize marketplace only after they approve it.

## What the agent sets up

`skills/re-workbook/workbook/` is a small Node server with no packages. The agent copies it to the place the user picks: the agent's workspace, a folder on the computer, or a page it publishes. `node server.mjs` serves the workbook. The green button calls `/api/approve`, which refuses until the plan is complete. Editing `codeApproved` in the JSON does not stick if the plan is unfinished.
