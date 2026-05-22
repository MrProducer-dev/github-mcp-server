# GitHub MCP Server

A [Model Context Protocol](https://modelcontextprotocol.io) server that gives Claude direct access to GitHub — browse repos, manage issues, and read code without leaving your AI conversation.

Built with the official MCP TypeScript SDK and Octokit.

---

## What you can do

Once connected, you talk to GitHub through Claude naturally:

> *"List all open issues in my project and summarize what needs attention"*

> *"Read the contents of `src/index.ts` in my repo and explain what it does"*

> *"Create an issue titled 'Fix login bug' with a detailed description"*

> *"Search for TypeScript MCP servers with more than 100 stars"*

> *"Show me the file structure of the `main` branch"*

---

## Tools

### Repositories
| Tool | Description |
|------|-------------|
| `github_list_repos` | List repos for your account or any user/org |
| `github_search_repos` | Search GitHub with full query syntax (e.g. `language:typescript stars:>100`) |
| `github_get_repo` | Get full details on a repo — stars, forks, license, open issues |

### Issues
| Tool | Description |
|------|-------------|
| `github_list_issues` | List open, closed, or all issues for a repo |
| `github_get_issue` | Fetch a specific issue with its full body |
| `github_create_issue` | Create a new issue with title, body, and labels |
| `github_create_comment` | Comment on any issue or pull request |

### Files
| Tool | Description |
|------|-------------|
| `github_get_file` | Read a file's contents from any branch or commit |
| `github_list_directory` | Browse the file tree at any path in the repo |

---

## Setup

**Prerequisites:** Node.js 18+, a GitHub Personal Access Token

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/github-mcp-server.git
cd github-mcp-server
npm install
npm run build
```

### 2. Create a GitHub token

Go to **GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens**.

Minimum scopes needed:
- `repo` — read/write access to repositories and issues
- `read:user` — list your repositories

### 3. Register with Claude Code

```bash
export GITHUB_TOKEN=ghp_your_token_here
claude mcp add github -e "GITHUB_TOKEN=$GITHUB_TOKEN" -- node /path/to/dist/index.js
```

### 4. Use it

Start a Claude Code session. Claude now has access to all 9 GitHub tools automatically.

---

## Development

```bash
npm run dev        # TypeScript watch mode
npm run inspector  # Launch MCP Inspector UI for interactive testing
```

---

## Project structure

```
src/
  index.ts          # Server entry point and request routing
  github.ts         # Authenticated Octokit singleton
  tools/
    repos.ts        # Repository tools
    issues.ts       # Issue management tools
    files.ts        # File and directory tools
```

---

## License

MIT
