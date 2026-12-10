---
name: skillify
description: Create or improve reusable agent skills. Use when asked to turn a repeatable workflow into a skill, write or revise SKILL.md, or improve a skill's description, instructions, or supporting resources. Do not use merely to execute an existing skill or complete a one-off task; for validation-only requests, use skill-testing.
---

# Skillify

Create or update a clean, compact skill that another agent can execute
without hidden context.

## Contract Checklist

- Skill frontmatter contains only `name` and `description`.
- `name` is lowercase hyphen-case, under 64 characters, and matches the folder.
- `description` explains what the skill does and exactly when it should and should not trigger. Include recognizable requests, input types, and relevant keywords. Clarify boundaries with neighboring skills where confusion is likely. Keep workflow details in the body unless they affect skill selection. Be concise without sacrificing those distinctions.
- Keep `description` within the [Agent Skills specification](https://agentskills.io/specification#description-field)'s 1–1024 character limit; do not impose a sentence count or arbitrary word limit.
- The body starts with a one-line task description, not background.
- The body includes `Contract Checklist`, `Workflow`, overall
  `Anti-Patterns`, and `Output`.
- Workflow steps are ordered and executable by a fresh agent.
- A structured, multi-step skill tells the executing agent to create and maintain a task-specific checklist unless the user asks otherwise. Use the available plan tool or a Markdown checklist in the chat. Single-action and read-only answers can stay lightweight.
- Each workflow step has bullets for details, guidance, tools, or stop
  conditions that apply to that step.
- Each workflow step includes an `Anti-patterns:` bullet with comma-separated
  anti-patterns for that step.
- Overall anti-patterns apply across the whole skill or every step.
- Extra detail that would bloat a workflow step lives under its own heading and
  is referenced from the relevant step.
- References, scripts, and assets are included only when they reduce repeated
  work.
- Placement is explicit and local by default unless the skill is already
  repo-sourced or the user asks for repo packaging.
- Installation is explicit: the skill is copied or symlinked into the active
  Codex skills directory before success is reported.
- The installed skill resolves to the intended `SKILL.md` path before success is
  reported.

## Workflow

1. Capture the repeatable workflow:
   - identify what the user says when they need the skill
   - identify the task the agent must complete
   - identify what successful completion looks like
   - identify common wrong paths, blockers, and premature success claims
   - Anti-patterns: capturing preferences instead of repeatable actions,
     missing the trigger phrase, omitting the success condition, omitting
     explicit non-goals
2. Decide whether the workflow deserves a skill:
   - create or update one when the process is repeated, fragile,
     domain-specific, tool-specific, or easy to execute incorrectly
   - avoid new skills for one-off preferences, ordinary coding style, or broad
     reminders that do not change execution
   - Anti-patterns: skillifying ordinary coding style, creating a skill that
     only says be careful, creating overlapping routing for every task
3. Decide where the skill belongs before writing files:
   - create new skills under `${CODEX_HOME:-$HOME/.codex}/skills/<skill-name>`
     by default so the user can use them immediately
   - edit a project or shared repo skill only when the installed skill already
     resolves there, or when the user explicitly asks to package or publish it
     there
   - if a skill was mistakenly created in a shared repo, move or copy it to the
     local skills directory, verify the local copy, then remove the shared copy
     if appropriate
   - Anti-patterns: using the current repo as the default placement, editing a
     shared skill when the installed skill resolves elsewhere, declaring success
     before installation
4. Write the skill in the standard compact format:
   - write the description for skill selection using the Contract Checklist rule above; compare it with neighboring skills so shared inputs have clear routing boundaries
   - for a structured workflow, tell the agent to start with the applicable steps, add dependent skill handoffs and post-action verification, and track completed, pending and blocked work. Check off work after evidence is available. When a stage requires judgment, the plan schedules the review and the agent makes the decision.
   - one-line task description immediately after the title
   - `Contract Checklist` for required properties and done criteria
   - `Workflow` with numbered steps and bullets beneath each step for details
     and guidance
   - each workflow step includes an `Anti-patterns:` bullet with
     comma-separated wrong paths for that step
   - `Anti-Patterns` for whole-skill or cross-step wrong paths
   - `Output` describing the final response or artifact shape
   - Anti-patterns: writing a long essay, hiding required behavior in
     background prose, skipping the standard headings, mixing step-specific and
     global guardrails
5. Split out bulky or shared detail:
   - create a named heading in `SKILL.md` when the detail is short and needed
     by multiple workflow steps
   - create `references/` when detail is long, conditional, or rarely needed
   - `scripts/` for deterministic checks or transformations
   - `assets/` for reusable output material
   - reference each extra heading or file from the workflow step that needs it
   - use paths relative to the skill root for local resource references in `SKILL.md`; link needed resources directly and avoid deep reference chains
   - Anti-patterns: dumping a manual into `SKILL.md`, creating unused
     resources, failing to reference extra headings or files from workflow steps
6. Add or update `agents/openai.yaml` with human-facing display metadata:
   - keep `display_name`, `short_description`, and `default_prompt` aligned
     with the skill
   - ensure `default_prompt` includes the literal `$skill-name` token
   - Anti-patterns: letting `agents/openai.yaml` drift from `SKILL.md`,
     expanding `$skill-name` accidentally, using internal implementation
     language in display metadata
7. Add tests using `skill-testing` when the skill is more than a tiny wrapper.
   - review descriptions using a positive trigger, a negative trigger, and an ambiguous request shared with a neighboring skill; use the descriptions alone to check whether the correct skill can be selected
   - for a structured workflow, test a complete request, a scope-limited request and a failed checkpoint. Check that dependent finish passes and post-action reviews are tracked when applicable.
   - Anti-patterns: adding broad tests that do not check the skill contract,
     skipping tests for fragile workflows
8. Install the skill so it is immediately usable:
   - for local skills, create or update
     `${CODEX_HOME:-$HOME/.codex}/skills/<skill-name>` with the finished skill
     folder
   - for repo-owned skills, create or refresh the symlink under
     `${CODEX_HOME:-$HOME/.codex}/skills/<skill-name>` so it resolves to the
     repo skill
   - do not stop after writing a skill in a project repo unless the installed
     Codex skill path also points at it
   - Anti-patterns: writing a skill but leaving it undiscoverable, creating a
     broken symlink, overwriting a user-local skill unintentionally
9. Verify the skill is available immediately:
   - confirm `${CODEX_HOME:-$HOME/.codex}/skills/<skill-name>/SKILL.md` exists,
     or that the installed skill symlink resolves to the intended repo skill
   - inspect the resolved `SKILL.md` path, not only the path that was written
   - run the relevant repo or skill validation command when one exists
   - when available, run `skills-ref validate <skill-directory>` for specification validation alongside behavioral review; if unavailable, report that and check frontmatter and naming directly rather than treating structural checks as proof of correct behavior
   - report the resolved install path and any validation command results back to the user
   - Anti-patterns: checking only the source path, skipping resolver or repo
     validation, reporting success without the resolved installed path

## Anti-Patterns

- Vague trigger descriptions such as "use for productivity".
- Descriptions that summarize internal workflow steps while omitting trigger conditions or likely exclusions.
- Forcing descriptions into a fixed sentence or word count that obscures skill-selection boundaries.
- Duplicating a whole manual in `SKILL.md` instead of using references.
- Creating a skill that only says "be careful".
- Depending on local absolute paths unless the skill is intentionally personal.
- Creating a new skill in a shared repo by default.
- Writing a skill but leaving it uninstalled or undiscoverable.
- Assuming a written skill is usable without checking the installed or symlink-resolved path.
- Declaring success without a verification step.
- Adding broad routing language that overlaps every other skill.

## Output

Report:

- skill name and edited or created path;
- installed or symlink-resolved `SKILL.md` path;
- validation commands run and their results;
- whether `agents/openai.yaml`, references, scripts, assets, or tests changed;
- any remaining blockers, missing context, or deliberate non-changes.
