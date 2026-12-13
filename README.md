# Gathered Type MCP

Read-only tools for agents helping people use the six Gathered Type publishing apps. A guide identifies its public source revision and links to both the relevant files and the changes since review. Check the installed version before acting on the advice.

| Tool | What it returns |
| --- | --- |
| `local_build` | Requirements and commands for an isolated app preview, verification and cleanup |
| `customization_guide` | Appearance, language or workflow options with a test and rollback plan |
| `troubleshoot` | An app-specific symptom to check, possible causes and a way to verify the result |

The tools cover Blog, Shop & POS, Marketing, Insights, Daily Devotional and Planner (Sastra). They do not execute commands, publish content or change settings.

The [Gathered Type Cloud connection](https://gatheredtype.com/cloud/help/#mcp) requires a paid subscription. It adds a connection summary and can include scheduled health checks and backup dates for one app with the owner's permission. The service handles sign-in and supplies approved readings. This project contains no customer data or access credentials.

## Keeping guides current

The daily check compares all six public main branches with [the reviewed references](src/references.json). A commit to any file triggers review, including code changes without documentation edits. The check verifies the cited files, selected settings in the implementation, and the setup commands. It reads public files at a fixed commit without executing them.

A change opens or updates one review issue. The run includes a proposed patch when all six checks succeed. A failed check leaves the previous references intact. The next clean run closes the issue.

For a guide update, use Node.js 24.22.3 or newer and run `npm ci --ignore-scripts`. Run `npm run guides:update` and review each comparison. Check the affected controls, examples, translations, rollback advice and troubleshooting steps in [guides.mjs](src/guides.mjs). Update the checks if a setting, file or launcher changed. Run `npm test` and `npm run guides:check` before opening a pull request. Never include live content, credentials or private installation details in an example.

The reference revision records the source used to review the guide. A hosted installation can run a different revision.

## License

[MIT](LICENSE)
