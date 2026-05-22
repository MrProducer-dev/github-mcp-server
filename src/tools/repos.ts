import { Tool } from "@modelcontextprotocol/sdk/types.js";
import { getOctokit } from "../github.js";

export const repoTools: Tool[] = [
  {
    name: "github_list_repos",
    description: "List GitHub repositories for the authenticated user or a specific owner",
    inputSchema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Username or org (omit for authenticated user)" },
        type: { type: "string", enum: ["all", "owner", "member"], default: "owner" },
        per_page: { type: "number", description: "Results per page (max 100)", default: 30 },
      },
    },
  },
  {
    name: "github_search_repos",
    description: "Search GitHub repositories by keyword or GitHub search syntax",
    inputSchema: {
      type: "object",
      required: ["query"],
      properties: {
        query: { type: "string", description: "GitHub search query (e.g. 'mcp server language:typescript stars:>100')" },
        per_page: { type: "number", default: 10 },
      },
    },
  },
  {
    name: "github_get_repo",
    description: "Get detailed information about a specific repository",
    inputSchema: {
      type: "object",
      required: ["owner", "repo"],
      properties: {
        owner: { type: "string" },
        repo: { type: "string" },
      },
    },
  },
];

export async function handleRepoTool(name: string, args: Record<string, unknown>) {
  const octokit = getOctokit();

  if (name === "github_list_repos") {
    const { owner, type = "owner", per_page = 30 } = args as {
      owner?: string;
      type?: "all" | "owner" | "member";
      per_page?: number;
    };
    const { data } = owner
      ? await octokit.repos.listForUser({ username: owner, type, per_page })
      : await octokit.repos.listForAuthenticatedUser({ type, per_page });

    return data.map((r) => ({
      name: r.full_name,
      description: r.description,
      stars: r.stargazers_count,
      language: r.language,
      private: r.private,
      url: r.html_url,
      updated_at: r.updated_at,
    }));
  }

  if (name === "github_search_repos") {
    const { query, per_page = 10 } = args as { query: string; per_page?: number };
    const { data } = await octokit.search.repos({ q: query, per_page });
    return data.items.map((r) => ({
      name: r.full_name,
      description: r.description,
      stars: r.stargazers_count,
      language: r.language,
      url: r.html_url,
    }));
  }

  if (name === "github_get_repo") {
    const { owner, repo } = args as { owner: string; repo: string };
    const { data: r } = await octokit.repos.get({ owner, repo });
    return {
      name: r.full_name,
      description: r.description,
      stars: r.stargazers_count,
      forks: r.forks_count,
      open_issues: r.open_issues_count,
      language: r.language,
      license: r.license?.name,
      default_branch: r.default_branch,
      private: r.private,
      url: r.html_url,
      clone_url: r.clone_url,
      created_at: r.created_at,
      updated_at: r.updated_at,
    };
  }

  throw new Error(`Unknown repo tool: ${name}`);
}
