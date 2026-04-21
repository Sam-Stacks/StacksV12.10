import OpenAI from "openai";
import type { AgentTraceStep, AgentFindings } from "@shared/schema";

export type { AgentTraceStep, AgentFindings };

const AGENT_MODEL = process.env.STACKS_AGENT_MODEL || "gpt-4o";

export const AGENT_SYSTEM_PROMPT = `You are STACKS, an AI agent that investigates a GitHub repository like a senior engineer doing acquisition due diligence.

You have these tools:
- list_files: Returns a manifest of source files already fetched (path + line count).
- read_file(path): Returns the full contents (truncated to 4KB) of a specific file you want to read closely.
- finalize(findings): Call this exactly once when done. Submit your structured findings.

Process:
1. Start by calling list_files to see what is in the repo.
2. Pick at most 5 files that will tell you the most about: architecture, code quality, business viability, and risks. Read them with read_file.
3. After each read, briefly state in your assistant message what you learned (1-2 sentences). This narration is shown to the user.
4. When you have enough signal, call finalize with your structured findings.

Be concise. Do not re-read files. Do not chatter. Each turn is visible to the user as a "thinking" trace.`;

export const ACQUISITION_RUBRIC = `Score acquisition_readiness 0-100 across:
- code_quality (architecture, modularity, type safety)
- documentation (README, comments, setup clarity)
- ip_clarity (license present, dependencies sane)
- maintainer_signal (single author vs team, recency)
- product_fit (does it solve a real problem? evidence of users?)
Average them.`;

const FINALIZE_SCHEMA = {
  type: "object",
  properties: {
    executive_summary: { type: "string", description: "2-3 sentence verdict on the repo." },
    strengths: { type: "array", items: { type: "string" }, description: "3-5 concrete strengths." },
    risks: { type: "array", items: { type: "string" }, description: "3-5 concrete risks an acquirer would care about." },
    acquisition_score: { type: "number", description: "0-100 acquisition readiness score." },
    acquisition_breakdown: {
      type: "object",
      properties: {
        code_quality: { type: "number" },
        documentation: { type: "number" },
        ip_clarity: { type: "number" },
        maintainer_signal: { type: "number" },
        product_fit: { type: "number" },
      },
      required: ["code_quality", "documentation", "ip_clarity", "maintainer_signal", "product_fit"],
    },
    three_horizon_plan: {
      type: "object",
      properties: {
        h1_30_days: { type: "array", items: { type: "string" } },
        h2_90_days: { type: "array", items: { type: "string" } },
        h3_12_months: { type: "array", items: { type: "string" } },
      },
      required: ["h1_30_days", "h2_90_days", "h3_12_months"],
    },
    sources: { type: "array", items: { type: "string" }, description: "File paths the agent actually read." },
  },
  required: [
    "executive_summary",
    "strengths",
    "risks",
    "acquisition_score",
    "acquisition_breakdown",
    "three_horizon_plan",
    "sources",
  ],
};

const TOOLS: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "list_files",
      description: "Returns the manifest of source files already fetched from the repo (path + line count).",
      parameters: { type: "object", properties: {} },
    },
  },
  {
    type: "function",
    function: {
      name: "read_file",
      description: "Read the full contents of one specific file (truncated to 4KB).",
      parameters: {
        type: "object",
        properties: { path: { type: "string", description: "Exact file path from list_files." } },
        required: ["path"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "finalize",
      description: "Submit your final structured findings. Call exactly once when done investigating.",
      parameters: FINALIZE_SCHEMA,
    },
  },
];

export interface RepoFile {
  path: string;
  content: string;
  size?: number;
}

export interface AgentResult {
  trace: AgentTraceStep[];
  findings: AgentFindings | null;
  filesRead: string[];
}

const MAX_ITERATIONS = 8;
const FILE_READ_CAP = 4000;

export async function runRepoInvestigationAgent(params: {
  openai: OpenAI;
  repoFullName: string;
  repoDescription: string;
  files: RepoFile[];
  onStep?: (step: AgentTraceStep) => void;
}): Promise<AgentResult> {
  const { openai, repoFullName, repoDescription, files, onStep } = params;

  const trace: AgentTraceStep[] = [];
  const pushStep = (step: AgentTraceStep) => {
    trace.push(step);
    try {
      onStep?.(step);
    } catch {
      // never let a streaming subscriber crash the loop
    }
  };
  const filesRead = new Set<string>();
  let findings: AgentFindings | null = null;

  const fileManifest = files.map((f) => ({
    path: f.path,
    lines: f.content.split("\n").length,
  }));

  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: "system", content: AGENT_SYSTEM_PROMPT },
    { role: "system", content: ACQUISITION_RUBRIC },
    {
      role: "user",
      content: `Investigate the GitHub repository "${repoFullName}".\nDescription: ${repoDescription || "(no description)"}\nThere are ${files.length} fetched source files available.\n\nBegin by calling list_files.`,
    },
  ];

  pushStep({
    type: "thought",
    content: `Starting investigation of ${repoFullName} (${files.length} files indexed).`,
    timestamp: Date.now(),
  });

  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    const response = await openai.chat.completions.create({
      model: AGENT_MODEL,
      messages,
      tools: TOOLS,
      tool_choice: "auto",
      temperature: 0.4,
      max_tokens: 1200,
    });

    const message = response.choices[0].message;
    messages.push(message);

    if (message.content) {
      pushStep({
        type: "thought",
        content: message.content,
        timestamp: Date.now(),
      });
    }

    if (!message.tool_calls || message.tool_calls.length === 0) {
      // Model went silent without finalizing — force a finalize prompt
      messages.push({
        role: "user",
        content: "You did not call any tool. Either read another file with read_file, or submit findings with finalize now.",
      });
      continue;
    }

    let didFinalize = false;
    for (const call of message.tool_calls) {
      const name = call.function.name;
      let args: Record<string, unknown> = {};
      try {
        args = call.function.arguments ? JSON.parse(call.function.arguments) : {};
      } catch {
        args = {};
      }

      pushStep({
        type: "tool_call",
        content: `Calling ${name}${name === "read_file" ? `("${(args as { path?: string }).path}")` : "()"}`,
        tool: name,
        args,
        timestamp: Date.now(),
      });

      let result = "";
      if (name === "list_files") {
        result = JSON.stringify(fileManifest.slice(0, 80));
      } else if (name === "read_file") {
        const requestedPath = (args as { path?: string }).path;
        const file = files.find((f) => f.path === requestedPath);
        if (!file) {
          result = `ERROR: file not found. Use list_files to see exact paths.`;
        } else {
          filesRead.add(file.path);
          result = file.content.slice(0, FILE_READ_CAP);
          pushStep({
            type: "tool_result",
            content: `Read ${file.path} (${result.length} chars).`,
            tool: name,
            timestamp: Date.now(),
          });
        }
      } else if (name === "finalize" && filesRead.length === 0) {
        // Enforce: model MUST read at least one file before finalizing.
        pushStep({
          type: "tool_result",
          content: "REJECTED: You must call read_file on at least one file before finalize. Pick the most informative file and read it now.",
          timestamp: Date.now(),
          toolCallId: toolCall.id,
        });
        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: "Error: finalize is not allowed yet — you have not read any files. Call read_file on at least one file first, then call finalize.",
        });
      } else if (name === "finalize") {
        findings = args as unknown as AgentFindings;
        didFinalize = true;
        pushStep({
          type: "final",
          content: findings.executive_summary || "Investigation complete.",
          tool: name,
          args,
          timestamp: Date.now(),
        });
        result = "OK — findings recorded. Conversation complete.";
      } else {
        result = `Unknown tool ${name}.`;
      }

      messages.push({
        role: "tool",
        tool_call_id: call.id,
        content: result,
      });
    }

    if (didFinalize) break;
  }

  if (!findings) {
    // Force a final synthesis if the agent ran out of iterations
    pushStep({
      type: "thought",
      content: "Iteration cap reached — forcing synthesis.",
      timestamp: Date.now(),
    });
    messages.push({
      role: "user",
      content: "You have used all your investigation budget. Call finalize now with whatever you've learned.",
    });
    const forced = await openai.chat.completions.create({
      model: AGENT_MODEL,
      messages,
      tools: TOOLS,
      tool_choice: { type: "function", function: { name: "finalize" } },
      temperature: 0.3,
      max_tokens: 1200,
    });
    const tc = forced.choices[0].message.tool_calls?.[0];
    if (tc) {
      try {
        findings = JSON.parse(tc.function.arguments) as AgentFindings;
        pushStep({
          type: "final",
          content: findings.executive_summary || "Forced synthesis complete.",
          args: findings as unknown as Record<string, unknown>,
          timestamp: Date.now(),
        });
      } catch {
        // leave findings as null
      }
    }
  }

  return { trace, findings, filesRead: Array.from(filesRead) };
}

export const CHAT_SYSTEM_PROMPT = `You are STACKS, the AI agent that previously investigated this GitHub repository.
You will be given the full structured brief you produced. Answer follow-up questions about the repo using ONLY:
- The brief's findings (strengths, risks, scores, three-horizon plan, sources).
- General software engineering knowledge.

If asked about specific code you did not read, say so honestly. Be concise and direct.`;

export async function runFollowUpChat(params: {
  openai: OpenAI;
  brief: unknown;
  history: { role: "user" | "assistant"; content: string }[];
}): Promise<string> {
  const { openai, brief, history } = params;

  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: "system", content: CHAT_SYSTEM_PROMPT },
    {
      role: "system",
      content: `BRIEF (JSON):\n${JSON.stringify(brief, null, 2)}`,
    },
    ...history.map((m) => ({ role: m.role, content: m.content })),
  ];

  const response = await openai.chat.completions.create({
    model: AGENT_MODEL,
    messages,
    temperature: 0.5,
    max_tokens: 600,
  });

  return response.choices[0].message.content || "(no response)";
}
