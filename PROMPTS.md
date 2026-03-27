# PROMPTS.md

A record of the prompts used to build this project in a single Claude Code session.

---

## 1. Initial Prompt — Project Bootstrap

> Create CLI tool for a todo list, using node + typescript, make sure to include unit tests for all the features. Validate the input data to avoid wrong results. Create a README file with the steps required to get the APP running, and also document all the features available.

---

## 2. CLAUDE.md Generation

Triggered via the built-in `/init` slash command:

> /init

Claude Code analyzed the codebase and auto-generated `CLAUDE.md` with common commands (build, test, single-test targeting) and a high-level description of the layered architecture (CLI → Service → Store), the dependency-injection pattern used for test isolation, and the prefix-matching behavior in `TodoStore.getById`.

---

## 3. Follow-up Prompt — Favorites Feature

> Now I need to add a new feature to mark task as favorite, if someone try to delete a favorite task make sure to add a confirmation message for the user. also make sure to update the README and the unit tests required.

---

## 4. Follow-up Prompt — This File

> from this session I need to put togetter the prompts we used for this project: Submit the prompts you used throughout the project. Your submission should include:
>
> The initial prompt you used to kick off the project
> Any follow-up prompts where you redirected, clarified, or course-corrected Claude
> The prompt you used to generate or update your CLAUDE.md file
>
> create a PROMPTS.md file with the info.

---

## Notes

There were no redirect or course-correction prompts in this session. The project was completed in a straight line:

1. Scaffolded the full project (types, store, service, CLI, tests, README)
2. Generated `CLAUDE.md` via `/init`
3. Added the favorites feature with confirmation prompt, updated tests and README
4. Documented prompts in this file
