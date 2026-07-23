import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Category = "Agent" | "Workflow";

export interface Project {
  id: string;
  title: string;
  description: string;
  category: Category;
  businessCategory?: string;
  tags: string[];
  creator: { name: string; handle: string; avatar: string };
  likes: number;
  systemPrompt?: string;
  workflowJson?: string;
  docsUrl?: string;
  createdAt: string;
  codeSample?: string;
  codeLanguage?: "json" | "python";
  details?: {
    overview: string;
    runtime: string;
    integration: string;
    highlights: string[];
  };
  documentation?: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  handle: string;
  avatar: string;
}

const SEED: Project[] = [
  {
    id: "p1",
    title: "Customer Support Telegram Agent",
    description:
      "24/7 multilingual support agent that triages tickets, answers FAQs from your knowledge base, and escalates to a human via Telegram.",
    category: "Agent",
    tags: ["LangChain", "Python", "Telegram", "RAG"],
    creator: { name: "Ana Ribeiro", handle: "anadev", avatar: "AR" },
    likes: 342,
    systemPrompt: "You are a helpful support agent. Use the KB tool before answering...",
    docsUrl: "https://example.com/docs/telegram-support",
    createdAt: "2026-06-14",
    codeLanguage: "python",
    codeSample: `from telegram import Update\nfrom telegram.ext import Application, CommandHandler, ContextTypes\n\nTOKEN = "YOUR_TELEGRAM_BOT_TOKEN"\n\nasync def start(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:\n    await update.message.reply_text("Hi! I can help with refunds, shipping, or product questions.")\n\napp = Application.builder().token(TOKEN).build()\napp.add_handler(CommandHandler("start", start))\n\n# RAG retrieval + policy checks before each answer\napp.run_polling()`,
    details: {
      overview:
        "This agent combines Telegram chat, a retrieval layer, and policy-aware routing to handle tier-1 support requests at scale.",
      runtime: "24/7 event-driven bot",
      integration: "Telegram + Postgres + OpenAI",
      highlights: [
        "Answers FAQs from your knowledge base with grounded retrieval.",
        "Escalates refund and billing questions to human operators.",
        "Keeps a full audit trail for compliance reviews.",
      ],
    },
    documentation: [
      "Create the Telegram bot, then wire its webhook to a secure deployment endpoint.",
      "Load your support knowledge base into a vector store that the agent can query during chats.",
      "Add policy checks and escalation rules so compliance-sensitive questions route to humans.",
      "Monitor response quality and connect analytics dashboards for continuous improvement.",
    ],
  },
  {
    id: "p2",
    title: "Automated GitHub PR Reviewer",
    description:
      "Reviews pull requests, suggests refactors, checks test coverage and posts inline comments. Powered by GPT-4 + tree-sitter.",
    category: "Agent",
    tags: ["AutoGen", "TypeScript", "GitHub", "DevTools"],
    creator: { name: "Marcus Lin", handle: "marcusl", avatar: "ML" },
    likes: 918,
    systemPrompt: "You are a senior code reviewer. Be concise and cite line numbers...",
    docsUrl: "https://example.com/docs/pr-reviewer",
    createdAt: "2026-05-02",
    codeLanguage: "python",
    codeSample: `import os\nimport subprocess\nfrom pathlib import Path\n\nREPO = Path("/workspace/repo")\n\ndef review_pull_request(pr_number: int) -> str:\n    subprocess.run(["git", "checkout", f"pull/{pr_number}/head"], cwd=REPO, check=True)\n    diff = subprocess.check_output(["git", "diff", "main...HEAD"], cwd=REPO, text=True)\n    return f"Reviewing PR #{pr_number}:\\n{diff[:4000]}"\n\nprint(review_pull_request(142))`,
    details: {
      overview:
        "A coding agent that inspects diffs, flags risky changes, and drafts actionable reviewer comments.",
      runtime: "CI-driven review loop",
      integration: "GitHub + OpenAI + tree-sitter",
      highlights: [
        "Checks for tests, security regressions, and maintainability risks.",
        "Posts inline review comments directly to GitHub.",
        "Summarizes changes for faster merge decisions.",
      ],
    },
    documentation: [
      "Connect a GitHub webhook or CI event so each PR triggers the reviewer automatically.",
      "Fetch the target branch diff and run project-specific quality checks before summarizing findings.",
      "Generate inline review suggestions and post them back to the PR with evidence.",
      "Store approval state and decision summaries for audit-friendly release reviews.",
    ],
  },
  {
    id: "p3",
    title: "n8n Lead Scraper → HubSpot",
    description:
      "Scrapes LinkedIn Sales Nav leads, enriches with Apollo, dedupes and pushes to HubSpot. Runs on a schedule.",
    category: "Workflow",
    tags: ["n8n", "Scraping", "CRM", "HubSpot"],
    creator: { name: "Priya Shah", handle: "priyabuilds", avatar: "PS" },
    likes: 611,
    workflowJson: '{"nodes":[{"name":"Trigger"},{"name":"Scrape"},{"name":"Enrich"}]}',
    docsUrl: "https://example.com/docs/n8n-leads",
    createdAt: "2026-06-28",
    codeLanguage: "json",
    codeSample: `{
  "name": "Lead Scraper to HubSpot",
  "nodes": [
    {
      "name": "Schedule Trigger",
      "type": "n8n-nodes-base.scheduleTrigger",
      "parameters": { "rule": { "interval": ["hours", 6] } }
    },
    {
      "name": "Scrape Leads",
      "type": "n8n-nodes-base.httpRequest",
      "parameters": { "url": "https://api.example.com/leads", "method": "POST" }
    },
    {
      "name": "Deduplicate",
      "type": "n8n-nodes-base.code",
      "parameters": { "jsCode": "return items.filter((item, index) => index === items.findIndex((x) => x.json.email === item.json.email));" }
    },
    {
      "name": "HubSpot Upsert",
      "type": "n8n-nodes-base.hubspot",
      "parameters": { "resource": "contact", "operation": "upsert" }
    }
  ]
}`,
    details: {
      overview:
        "A scheduled n8n workflow that scrapes qualified leads, deduplicates them, and merges them into HubSpot with minimal manual effort.",
      runtime: "Every 6 hours",
      integration: "Apollo + HubSpot + n8n",
      highlights: [
        "Normalizes lead payloads before importing to CRM.",
        "Avoids duplicate contacts with a built-in dedupe step.",
        "Supports retry and dead-letter handling for failed requests.",
      ],
    },
    documentation: [
      "Create the schedule trigger and point it at your source API or scraping endpoint.",
      "Normalize payloads into a common schema before any enrichment or deduplication runs.",
      "Use the HubSpot node to upsert contacts with field mapping and ownership metadata.",
      "Add error handling and a notification branch so failed imports are visible immediately.",
    ],
  },
  {
    id: "p4",
    title: "Meeting Notes → Notion + Linear Tasks",
    description:
      "Transcribes Zoom calls, extracts action items with an LLM and creates Linear tickets + Notion summary.",
    category: "Workflow",
    tags: ["n8n", "Notion", "Linear", "Whisper"],
    creator: { name: "Jonas Weber", handle: "jonasw", avatar: "JW" },
    likes: 456,
    workflowJson: '{"nodes":[{"name":"Zoom"},{"name":"Whisper"},{"name":"LLM"}]}',
    createdAt: "2026-07-01",
    codeLanguage: "json",
    codeSample: `{
  "name": "Meeting Notes Automation",
  "nodes": [
    {
      "name": "Zoom Webhook",
      "type": "n8n-nodes-base.webhook",
      "parameters": { "httpMethod": "POST", "path": "zoom-transcript" }
    },
    {
      "name": "Whisper Transcribe",
      "type": "n8n-nodes-base.httpRequest",
      "parameters": { "url": "https://api.openai.com/v1/audio/transcriptions", "method": "POST" }
    },
    {
      "name": "Summarize Action Items",
      "type": "n8n-nodes-base.openAi",
      "parameters": { "operation": "chat", "prompt": "Extract tasks, owners, and deadlines from this transcript." }
    },
    {
      "name": "Create Notion + Linear Items",
      "type": "n8n-nodes-base.splitInBatches",
      "parameters": { "batchSize": 10 }
    }
  ]
}`,
    details: {
      overview:
        "This workflow turns completed calls into structured action items that land in Notion and Linear without manual copy-pasting.",
      runtime: "Triggered by webhook",
      integration: "Zoom + OpenAI + Notion + Linear",
      highlights: [
        "Transcribes recordings with speech-to-text before summarization.",
        "Extracts owners, deadlines, and project context from each meeting.",
        "Creates tasks in two systems from the same structured output.",
      ],
    },
    documentation: [
      "Expose a webhook endpoint that receives transcripts or meeting metadata from Zoom.",
      "Pass the payload to a transcription and summarization step using your LLM provider.",
      "Map the extracted tasks into Linear and Notion with the correct owner and due date.",
      "Add a review queue so human operators can validate high-risk task creation.",
    ],
  },
  {
    id: "p5",
    title: "AI Research Analyst Agent",
    description:
      "Autonomous agent that browses the web, reads PDFs and produces cited markdown reports with charts.",
    category: "Agent",
    tags: ["LangChain", "Python", "Research", "RAG"],
    creator: { name: "Sofia Costa", handle: "sofia", avatar: "SC" },
    likes: 1284,
    createdAt: "2026-04-18",
    codeLanguage: "python",
    codeSample: `from langchain_openai import ChatOpenAI
from langchain.chains import RetrievalQA
from langchain.vectorstores import Chroma

llm = ChatOpenAI(model="gpt-4.1", temperature=0.2)
vectorstore = Chroma(persist_directory="./data/chroma")
qa_chain = RetrievalQA.from_chain_type(llm=llm, retriever=vectorstore.as_retriever())

query = "Summarize the latest policy changes in the financial services sector"
answer = qa_chain.invoke({"query": query})
print(answer["result"])`,
    details: {
      overview:
        "A research copilot that synthesizes evidence from PDFs and web sources into cited markdown briefs for analysts.",
      runtime: "Interactive analyst workflow",
      integration: "OpenAI + Chroma + web search",
      highlights: [
        "Queries relevant documents and the web in parallel.",
        "Generates markdown reports with citations and charts.",
        "Stores the retrieval state for follow-up questions.",
      ],
    },
    documentation: [
      "Ingest source documents into a persistent vector store and index them by source metadata.",
      "Use a retrieval-augmented prompt so the model cites evidence before drafting a report.",
      "Generate markdown, tables, and chart summaries for stakeholders in a single pass.",
      "Add a follow-up chat layer so analysts can ask targeted follow-up questions on the same context.",
    ],
  },
  {
    id: "p6",
    title: "Stripe Dunning Workflow",
    description:
      "Detects failed payments, sends personalized recovery emails via Resend and pauses accounts after 3 retries.",
    category: "Workflow",
    tags: ["n8n", "Stripe", "Email", "Billing"],
    creator: { name: "Devon Ali", handle: "devon", avatar: "DA" },
    likes: 289,
    createdAt: "2026-07-10",
    codeLanguage: "json",
    codeSample: `{
  "name": "Stripe Dunning Recovery",
  "nodes": [
    {
      "name": "Stripe Webhook",
      "type": "n8n-nodes-base.webhook",
      "parameters": { "path": "stripe-payment-failed" }
    },
    {
      "name": "Check Retry Count",
      "type": "n8n-nodes-base.code",
      "parameters": { "jsCode": "const retries = $json.retries || 0; return retries < 3;" }
    },
    {
      "name": "Send Recovery Email",
      "type": "n8n-nodes-base.resend",
      "parameters": { "to": "{{$json.customer_email}}", "subject": "payment-recovery" }
    },
    {
      "name": "Pause Customer Access",
      "type": "n8n-nodes-base.httpRequest",
      "parameters": { "url": "https://api.example.com/customers/pause", "method": "POST" }
    }
  ]
}`,
    details: {
      overview:
        "A billing recovery workflow that reacts to failed payments, personalizes outreach, and controls access after repeated failures.",
      runtime: "Real-time payment event flow",
      integration: "Stripe + Resend + billing API",
      highlights: [
        "Uses retry thresholds to determine when to pause billing access.",
        "Personalizes each customer message with billing context.",
        "Logs every recovery action for audit compliance.",
      ],
    },
    documentation: [
      "Subscribe to Stripe webhook events and filter for failed payment notifications only.",
      "Look up the customer, retry history, and preferred recovery path before sending outreach.",
      "Compose the email and trigger account actions only after the policy thresholds are satisfied.",
      "Store every event in an audit log so finance and support can review recovery decisions.",
    ],
  },
  {
    id: "p7",
    title: "Multi-Agent Coding Team (AutoGen)",
    description:
      "Planner, coder, tester and reviewer agents collaborate to ship features from a single prompt.",
    category: "Agent",
    tags: ["AutoGen", "Python", "Multi-Agent"],
    creator: { name: "Yuki Tanaka", handle: "yuki", avatar: "YT" },
    likes: 2041,
    createdAt: "2026-03-22",
    codeLanguage: "python",
    codeSample: `from autogen import AssistantAgent, UserProxyAgent, GroupChat, GroupChatManager

planner = AssistantAgent(name="planner", system_message="Break the task into milestones.")
coder = AssistantAgent(name="coder", system_message="Write production-ready code.")
tester = AssistantAgent(name="tester", system_message="Design unit tests and edge cases.")
reviewer = AssistantAgent(name="reviewer", system_message="Check quality, security, and maintainability.")

agents = [planner, coder, tester, reviewer]
chat = GroupChat(agents=agents, max_round=6)
manager = GroupChatManager(groupchat=chat)

user_proxy = UserProxyAgent(name="user_proxy")
user_proxy.initiate_chat(manager, message="Build a webhook validator with tests")`,
    details: {
      overview:
        "A collaborative coding swarm where planner, builder, tester, and reviewer agents share a single objective and refine the output together.",
      runtime: "Task-oriented multi-agent execution",
      integration: "AutoGen + Python + local workspace",
      highlights: [
        "Routes work between specialized agents instead of a single monolithic prompt.",
        "Produces code, tests, and review notes as a single handoff package.",
        "Works well for shipping small features from a single issue description.",
      ],
    },
    documentation: [
      "Initialize the planner, coder, tester, and reviewer agents with specialized system prompts.",
      "Feed the task description and repository context into the planner so it can propose milestones.",
      "Let the coding and testing agents iterate before the reviewer gives final quality feedback.",
      "Persist the generated patches and review notes into a workspace or pull request artifact.",
    ],
  },
  {
    id: "p8",
    title: "Shopify Abandoned Cart Recovery",
    description:
      "AI-personalized recovery emails with product-specific incentives. Boosts recovery rate by 3-5x.",
    category: "Workflow",
    tags: ["n8n", "Shopify", "Email", "Ecommerce"],
    creator: { name: "Lena Novak", handle: "lena", avatar: "LN" },
    likes: 523,
    createdAt: "2026-06-05",
    codeLanguage: "json",
    codeSample: `{
  "name": "Abandoned Cart Recovery",
  "nodes": [
    {
      "name": "Shopify Trigger",
      "type": "n8n-nodes-base.shopify",
      "parameters": { "resource": "cart", "operation": "abandoned" }
    },
    {
      "name": "Personalize Offer",
      "type": "n8n-nodes-base.openAi",
      "parameters": { "operation": "chat", "prompt": "Create a short recovery email using the cart items and customer profile." }
    },
    {
      "name": "Send via Resend",
      "type": "n8n-nodes-base.resend",
      "parameters": { "to": "{{$json.customer_email}}", "subject": "You left something behind" }
    }
  ]
}`,
    details: {
      overview:
        "A commerce workflow that sends personalized reminders to customers who left products behind in their cart.",
      runtime: "Triggered on abandoned carts",
      integration: "Shopify + Resend + OpenAI",
      highlights: [
        "Tailors the message to the exact products left behind.",
        "Uses product-level incentives to improve recovery conversion.",
        "Supports segmentation by customer value and recency.",
      ],
    },
    documentation: [
      "Set a Shopify trigger for abandoned carts and capture customer and item metadata.",
      "Use your LLM to generate a recovery email that references the exact products left behind.",
      "Personalize incentives based on product margin, customer lifetime value, and cart size.",
      "Send the message through Resend and track opens, clicks, and purchases in your analytics tool.",
    ],
  },
  {
    id: "p9",
    title: "Voice-to-CRM Sales Agent",
    description:
      "Reps dictate call notes; agent extracts contacts, next steps and logs to Salesforce automatically.",
    category: "Agent",
    tags: ["LangChain", "Whisper", "Salesforce"],
    creator: { name: "Ravi Patel", handle: "ravip", avatar: "RP" },
    likes: 377,
    createdAt: "2026-07-15",
    codeLanguage: "python",
    codeSample: `import os
import requests
from openai import OpenAI

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


def transcribe_and_log(audio_path: str) -> None:
    with open(audio_path, "rb") as audio_file:
        transcript = client.audio.transcriptions.create(model="whisper-1", file=audio_file)
    payload = {
        "summary": transcript.text,
        "source": "sales-call",
        "next_step": "Follow up with the customer this afternoon"
    }
    requests.post("https://api.example.com/crm/notes", json=payload, timeout=10)

transcribe_and_log("call.mp3")`,
    details: {
      overview:
        "A voice-first sales assistant that turns call audio into CRM-ready notes and next steps for the broader revenue team.",
      runtime: "Post-call processing",
      integration: "Whisper + OpenAI + Salesforce",
      highlights: [
        "Transcribes spoken notes into structured CRM updates.",
        "Extracts follow-up tasks and contact details from the conversation.",
        "Integrates with sales tooling to reduce manual admin work.",
      ],
    },
    documentation: [
      "Capture the call recording and send it through a transcription pipeline using Whisper.",
      "Summarize the conversation into CRM fields such as next step, call outcome, and contact owner.",
      "Push the structured summary into Salesforce or your preferred CRM with a retry-safe request.",
      "Review the extracted data with sales ops and refine prompts as your vocabulary evolves.",
    ],
  },
];

interface StoreCtx {
  user: User | null;
  projects: Project[];
  liked: Set<string>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => void;
  toggleLike: (id: string) => void;
  addProject: (p: Omit<Project, "id" | "likes" | "createdAt" | "creator">) => Project;
}

const Ctx = createContext<StoreCtx | null>(null);

const LS_USER = "aihub.user";
const LS_PROJECTS = "aihub.projects";
const LS_LIKED = "aihub.liked";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>(SEED);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const u = localStorage.getItem(LS_USER);
      if (u) setUser(JSON.parse(u));
      const p = localStorage.getItem(LS_PROJECTS);
      if (p) setProjects(JSON.parse(p));
      const l = localStorage.getItem(LS_LIKED);
      if (l) setLiked(new Set(JSON.parse(l)));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(LS_PROJECTS, JSON.stringify(projects));
  }, [projects, hydrated]);
  useEffect(() => {
    if (hydrated) localStorage.setItem(LS_LIKED, JSON.stringify([...liked]));
  }, [liked, hydrated]);

  const signIn = async (email: string, _password: string) => {
    await new Promise((r) => setTimeout(r, 400));
    const handle = email.split("@")[0];
    const u: User = {
      id: crypto.randomUUID(),
      name: handle,
      email,
      handle,
      avatar: handle.slice(0, 2).toUpperCase(),
    };
    setUser(u);
    localStorage.setItem(LS_USER, JSON.stringify(u));
  };

  const signUp = async (name: string, email: string, _password: string) => {
    await new Promise((r) => setTimeout(r, 400));
    const handle = name.toLowerCase().replace(/\s+/g, "");
    const u: User = {
      id: crypto.randomUUID(),
      name,
      email,
      handle,
      avatar: name.slice(0, 2).toUpperCase(),
    };
    setUser(u);
    localStorage.setItem(LS_USER, JSON.stringify(u));
  };

  const signOut = () => {
    setUser(null);
    localStorage.removeItem(LS_USER);
  };

  const toggleLike = (id: string) => {
    const isLiked = liked.has(id);
    setLiked((prev) => {
      const next = new Set(prev);
      if (isLiked) next.delete(id);
      else next.add(id);
      return next;
    });
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, likes: p.likes + (isLiked ? -1 : 1) } : p))
    );
  };

  const addProject: StoreCtx["addProject"] = (p) => {
    const project: Project = {
      ...p,
      id: crypto.randomUUID(),
      likes: 0,
      createdAt: new Date().toISOString().slice(0, 10),
      creator: user
        ? { name: user.name, handle: user.handle, avatar: user.avatar }
        : { name: "Anonymous", handle: "anon", avatar: "AN" },
    };
    setProjects((prev) => [project, ...prev]);
    return project;
  };

  return (
    <Ctx.Provider value={{ user, projects, liked, signIn, signUp, signOut, toggleLike, addProject }}>
      {children}
    </Ctx.Provider>
  );
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore outside provider");
  return c;
}
