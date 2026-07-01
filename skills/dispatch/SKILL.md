---
name: Dispatch
description: Fire-and-forget dispatch of independent work to one or more background Codex threads, then immediately return to the current chat. Use when the user wants quick or substantial tasks handled elsewhere so this thread stays focused.
---

# Dispatch

## Contract

When invoked with `$Dispatch`, `$dispatch`, or an explicit request to run work
in parallel, treat the request as a dispatch request: identify one or more
independent tasks that can run in separate Codex threads, start those threads
when the tool surface supports it, report the thread IDs, and then quickly
return control to the current chat.

This skill is primarily for getting independent work out of the current thread
so the user can keep talking here. It can be used for quick tasks as well as
large tasks. For example, if the user notices three unrelated UI issues while
working on a larger feature, dispatch each issue to its own thread and return
here immediately.

Do not monitor worker progress, wait for completion, or merge worker output back
into this thread by default. The worker threads are user-visible and own their
own follow-up. Only coordinate or merge if the user explicitly asks for that in
the current request.

Each new Codex thread starts without the current chat context. Before creating
any worker thread, write a self-contained work spec that carries forward every
piece of context the worker needs: the user's actual request, relevant prior
decisions from this chat, target projects or apps, files or URLs, required
tools or connectors, constraints, success criteria, and expected reporting
format.

In the Codex desktop app, the expected thread tool is
`codex_app.create_thread`. It is usually exposed lazily: discover it first with
`tool_search` using a query like `create_thread`, then call it with a
self-contained prompt and a target such as `projectless` or a specific project.

Use this skill for genuinely independent dispatchable work:

- Multiple unrelated tasks that can proceed without shared intermediate state.
- Independent code investigations, reviews, research tracks, or implementation areas.
- Quick self-contained fixes the user wants handled elsewhere, such as separate
  UI issues noticed during unrelated work.
- A self-contained task the user wants handled elsewhere while this thread
  continues.
- Several independent tasks that each have their own clear output, owner thread,
  and success criteria.

Do not create parallel threads when the work must be done sequentially, depends
on one shared mutable file or database lock, requires one interactive browser
session, or needs one coherent authorial voice before any delegation.

If the user asks for `$Dispatch` or `$dispatch` alongside an ordinary
current-thread task, first identify what should be handed off and what should
stay here. If there is no independent handoff unit, say so briefly and continue
locally.

## Workflow

1. Decide whether dispatch is appropriate.
   - Use dispatch only for tasks that can make progress without the current
     chat's next interaction.
   - Prefer one worker thread per independent task or workstream.
   - Quick tasks are valid dispatch targets when they are independent and the
     user wants them out of this thread.
   - Do not create multiple workers for the same tiny issue. Create one worker
     per independent issue or task.
   - If the task is not dispatchable, say why in one sentence and continue in
     the current thread.
2. Identify the independent units of work.
   - Split by repository area, route, file ownership, issue, question, or deliverable section.
   - Keep each packet small enough for a fresh thread to complete without hidden context.
   - If dependencies exist, keep dependent steps out of the dispatched packet
     unless the worker can complete them independently.
3. Build the context bundle for worker prompts.
   - Include all relevant facts from the current chat because worker threads do not inherit them.
   - Name where the work should happen: repo path, project target, app, website, external service, or connector.
   - Name which tools to use or discover when that matters, including MCP or app tools mentioned by the user.
   - Include constraints such as "read-only", "do not commit", "use this skill", "avoid screenshots", or "verify with tests".
   - Include current assumptions, decisions already made, known blockers, and any user preferences that affect the packet.
   - Include the worker's own closeout contract: what it should tell the user
     in its thread, such as changed files, commands run, blockers, links, or
     next-step recommendations.
4. Discover the Codex thread tool before concluding it is unavailable.
   - Call `tool_search` for `create_thread`.
   - Use `codex_app.create_thread` when exposed.
   - Pass a self-contained prompt and the correct target:
     - `projectless` for general work or work that does not belong to one repo.
     - A specific project target for repo-bound work when the tool supports it.
   - Do not discover or use monitoring tools such as `read_thread` or
     `send_message_to_thread` unless the user explicitly asks this thread to
     monitor, coordinate, or merge worker results.
   - Use subagents only when the user explicitly asks for subagents/local
     workers, when `codex_app.create_thread` is genuinely unavailable after
     targeted discovery, or when creating sidebar-visible user-owned threads
     would be inappropriate for the task.
   - If no live parallel execution tool is available after targeted discovery,
     prepare the packets as copyable prompts and say that live parallel
     execution is unavailable in this environment.
5. Write each packet as a self-contained prompt.
   - Start with a compact spec: goal, context, target location, required tools, constraints, success criteria, and handoff format.
   - Include the goal, relevant paths or URLs, constraints, expected output, and any verification requested by the user.
   - Do not rely on "as discussed above", "the current repo", "this file", or other context that only exists in the parent chat.
   - Tell workers not to edit shared files unless their packet explicitly requires it.
   - Tell workers to report findings, changed files, commands run, and blockers
     in their own thread.
6. Start workers only after the packets are clear.
   - Use separate Codex threads for independent packets by default.
   - Avoid sending multiple workers into the same file unless the task is read-only.
   - After a successful `create_thread` call, preserve the returned thread ID
     so it can be reported or monitored.
7. Return to the current chat.
   - Report the dispatched packet name(s), created thread ID(s), and what each
     worker is expected to do.
   - Do not wait for worker completion.
   - Do not read worker results back into this thread.
   - Continue the current conversation or current local task after dispatch.
8. Merge only when explicitly requested.
   - If the user asks for a final integrated result, read worker results,
     reconcile conflicts, and verify in the main thread.
   - If workers are simply handling independent tasks, leave them to report in
     their own threads and avoid dragging their work back into this chat.

## Guardrails

- Do not interpret `$Dispatch` or `$dispatch` as local shell-command
  parallelism or `multi_tool_use.parallel` only; Dispatch means create parallel
  Codex threads when the tool is available.
- Do not interpret `$Dispatch` or `$dispatch` as permission to create helper
  threads for a local coordination exercise. It means dispatch independent
  background work and return to the current chat.
- Do not skip `tool_search` for `create_thread` just because the tool is not
  initially visible; Codex thread tools are often lazy-loaded.
- Do not create a new thread with a thin prompt that depends on the current
  chat for meaning; worker prompts must stand alone.
- Do not assume "current project", "same instructions", memory, attached files,
  or earlier discussion will be visible in a new thread unless explicitly
  copied into that thread's prompt.
- Do not use subagents instead of Codex threads unless the user explicitly asks
  for subagents/local workers or thread creation is unavailable after targeted
  discovery.
- Do not claim work was done in parallel if only prompts were prepared.
- Do not let worker outputs bypass review; the main thread owns the final answer and any committed changes.
- Do not split a task so finely that coordination costs exceed the benefit.
- Do not parallelize commands that are known to contend on the same local database, lockfile, deployment, or external resource.
- Do not keep the current thread occupied watching workers unless the user
  explicitly asked for monitoring or final integration.
- Preserve the user's newest instruction if it conflicts with an already-started packet.

## Output Expectations

When work is dispatched, keep the user updated with:

- the packet list immediately before or after launch
- the created Codex thread IDs or links when available
- a brief statement that you are returning to the current chat

Only provide worker status and a final integrated result when the user asked
you to monitor or merge the work.

When live parallel execution is unavailable, output:

- `Parallel execution unavailable here.`
- the shortest useful set of copyable prompts for the user to launch manually
