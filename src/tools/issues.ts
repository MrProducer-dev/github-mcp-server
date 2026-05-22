import { Tool } from "@modelcontextprotocol/sdk/types.js";
import { getOctokit } from "../github.js";

export const issueTools: Tool[] = [
  {
    name: "github_list_issues",
    description: "List issues for a repository",
    inputSchema: {
      type: "object",
      required: ["owner", "repo"],
      properties: {
        owner: { type: "string" },
        repo: { type: "string" },
        state: { type: "string", enum: ["open", "closed", "all"], default: "open" },
        per_page: { type: "number", default: 20 },
      },
    },
  },
  {
    name: "github_get_issue",
    description: "Get a specific issue with its full body and metadata",
    inputSchema: {
      type: "object",
      required: ["owner", "repo", "issue_number"],
      properties: {
        owner: { type: "string" },
        repo: { type: "string" },
        issue_number: { type: "number" },
      },
    },
  },
  {
    name: "github_create_issue",
    description: "Create a new issue in a repository",
    inputSchema: {
      type: "object",
      required: ["owner", "repo", "title"],
      properties: {
        owner: { type: "string" },
        repo: { type: "string" },
        title: { type: "string" },
        body: { type: "string" },
        labels: { type: "array", items: { type: "string" } },
      },
    },
  },
  {
    name: "github_create_comment",
    description: "Add a comment to an issue or pull request",
    inputSchema: {
      type: "object",
      required: ["owner", "repo", "issue_number", "body"],
      properties: {
        owner: { type: "string" },
        repo: { type: "string" },
        issue_number: { type: "number" },
        body: { type: "string" },
      },
    },
  },
];

export async function handleIssueTool(name: string, args: Record<string, unknown>) {
  const octokit = getOctokit();

  if (name === "github_list_issues") {
    const { owner, repo, state = "open", per_page = 20 } = args as {
      owner: string;
      repo: string;
      state?: "open" | "closed" | "all";
      per_page?: number;
    };
    const { data } = await octokit.issues.listForRepo({ owner, repo, state, per_page });
    return data.map((i) => ({
      number: i.number,
      title: i.title,
      state: i.state,
      author: i.user?.login,
      labels: i.labels.map((l) => (typeof l === "string" ? l : l.name)),
      comments: i.comments,
      created_at: i.created_at,
      url: i.html_url,
    }));
  }

  if (name === "github_get_issue") {
    const { owner, repo, issue_number } = args as {
      owner: string;
      repo: string;
      issue_number: number;
    };
    const { data: i } = await octokit.issues.get({ owner, repo, issue_number });
    return {
      number: i.number,
      title: i.title,
      state: i.state,
      author: i.user?.login,
      body: i.body,
      labels: i.labels.map((l) => (typeof l === "string" ? l : l.name)),
      comments: i.comments,
      created_at: i.created_at,
      updated_at: i.updated_at,
      url: i.html_url,
    };
  }

  if (name === "github_create_issue") {
    const { owner, repo, title, body, labels } = args as {
      owner: string;
      repo: string;
      title: string;
      body?: string;
      labels?: string[];
    };
    const { data: i } = await octokit.issues.create({ owner, repo, title, body, labels });
    return { number: i.number, title: i.title, url: i.html_url };
  }

  if (name === "github_create_comment") {
    const { owner, repo, issue_number, body } = args as {
      owner: string;
      repo: string;
      issue_number: number;
      body: string;
    };
    const { data: c } = await octokit.issues.createComment({ owner, repo, issue_number, body });
    return { id: c.id, url: c.html_url, created_at: c.created_at };
  }

  throw new Error(`Unknown issue tool: ${name}`);
}
