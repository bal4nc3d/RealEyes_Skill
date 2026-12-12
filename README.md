# RealEyes skill

This is the agent-skill version of RealEyes. It is not the hosted RealEyes site, and it does not change that project.

An agent reads this repository, builds the workbook where the user wants it, and runs the planning protocol in the same chat. The user types `re-workbook`. They do not copy a prompt back and forth.

The user decides what the product is for. The agent decides how to build it. The agent has to name every purpose decision it can find, at least 20 for a simple product and 50 to 100 when the product remembers data or serves more than one person, and then ask them one at a time. Coding stays off until the workbook's green button is available and the user approves it there or in the chat.

## Use it

Install the skill, or point an agent at this repository.

Cursor and Grok Build read `.agents/skills/re-workbook/SKILL.md` when this repo is the project. To use it in every project, copy that folder to `~/.cursor/skills/re-workbook/` or `~/.agents/skills/re-workbook/`.

Other agents can be told: read `https://github.com/bal4nc3d/RealEyes_Skill` and follow `.agents/skills/re-workbook/SKILL.md`.

Then type `re-workbook`.

## What the agent sets up

`workbook/` is a small Node server with no packages. The agent copies it to the place the user picks: the agent's workspace, a folder on the computer, or a page it publishes. `node server.mjs` serves the workbook. The green button calls `/api/approve`, which refuses until the plan is complete. Editing `codeApproved` in the JSON does not stick if the plan is unfinished.

## Submitting it to Cursor's directory

Cursor loads skills from a folder. There is no public form in Cursor's own docs that accepts a repo and lists it on their site. This repository is already in the shape their loader expects. A directory listing, if they open one, would point at `.agents/skills/re-workbook/`.
