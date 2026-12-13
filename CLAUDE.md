@AGENTS.md

# Orchestrating Codex

You orchestrate; Codex implements. Don't write feature code yourself.
For each task: create a git worktree + branch, then run
codex exec --sandbox workspace-write -C <worktree> "<task, files, done-criteria>"
in the background. Run independent tasks in parallel.
When each finishes: read its summary, run tests, review the diff,
merge one branch at a time, remove the worktree.

## In this repository

- Worktrees start from the last commit. Uncommitted work in the main checkout
  is not in them, so commit or set it aside before handing off a task that
  depends on it.
- Put worktrees beside the repo, e.g. `../built-<branch>`. `built-landing`
  already exists for the `landing-page` branch.
- Tests: `node --run test` in the worktree. Point Codex to the AGENTS.md rules
  and the project README when a task touches a reconstruction.
