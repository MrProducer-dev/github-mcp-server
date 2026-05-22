import { Tool } from "@modelcontextprotocol/sdk/types.js";
import { getOctokit } from "../github.js";

export const fileTools: Tool[] = [
  {
    name: "github_get_file",
    description: "Read the contents of a file from a GitHub repository",
    inputSchema: {
      type: "object",
      required: ["owner", "repo", "path"],
      properties: {
        owner: { type: "string" },
        repo: { type: "string" },
        path: { type: "string", description: "File path within the repository (e.g. 'src/index.ts')" },
        ref: { type: "string", description: "Branch, tag, or commit SHA (default: repo default branch)" },
      },
    },
  },
  {
    name: "github_list_directory",
    description: "List files and subdirectories at a path in a GitHub repository",
    inputSchema: {
      type: "object",
      required: ["owner", "repo"],
      properties: {
        owner: { type: "string" },
        repo: { type: "string" },
        path: { type: "string", description: "Directory path (default: repo root)", default: "" },
        ref: { type: "string", description: "Branch, tag, or commit SHA" },
      },
    },
  },
];

export async function handleFileTool(name: string, args: Record<string, unknown>) {
  const octokit = getOctokit();

  if (name === "github_get_file") {
    const { owner, repo, path, ref } = args as {
      owner: string;
      repo: string;
      path: string;
      ref?: string;
    };
    const { data } = await octokit.repos.getContent({ owner, repo, path, ref });

    if (Array.isArray(data)) {
      throw new Error(`'${path}' is a directory — use github_list_directory instead`);
    }
    if (data.type !== "file") {
      throw new Error(`'${path}' is not a file (type: ${data.type})`);
    }

    const content = Buffer.from(data.content, "base64").toString("utf-8");
    return {
      path: data.path,
      size: data.size,
      sha: data.sha,
      content,
      url: data.html_url,
    };
  }

  if (name === "github_list_directory") {
    const { owner, repo, path = "", ref } = args as {
      owner: string;
      repo: string;
      path?: string;
      ref?: string;
    };
    const { data } = await octokit.repos.getContent({ owner, repo, path, ref });

    if (!Array.isArray(data)) {
      throw new Error(`'${path}' is a file — use github_get_file instead`);
    }

    return data.map((item) => ({
      name: item.name,
      path: item.path,
      type: item.type,
      size: item.type === "file" ? item.size : null,
      url: item.html_url,
    }));
  }

  throw new Error(`Unknown file tool: ${name}`);
}
