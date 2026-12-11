const KB=[
['summary profile who about nigeria engineer','Adeleye Olalekan Matteaw is a product-minded Fullstack AI and Automation Engineer based in Nigeria. He builds web applications, backend services and business automation, and adds applied AI such as LLM integration, RAG, embeddings, vector search and tool-using agents.'],
['experience work job career history employer brightpath cedarbridge','He worked as a Fullstack Developer at Brightpath Software Studio (remote, UK, Aug 2020 to Dec 2022) with React, JavaScript, Node.js, Express and MongoDB, and as a Junior Web Developer at Cedarbridge Digital (Lagos, Jun 2018 to Jul 2020) with HTML, CSS, JavaScript, PHP and MySQL.'],
['skills stack technologies frontend react next typescript javascript python tailwind','Languages and frontend: JavaScript, TypeScript, Python, SQL, React, Next.js and Tailwind CSS. He also has experience with PHP, Laravel and GraphQL.'],
['backend api node express fastapi rest webhooks authentication database postgres mongodb redis mysql','Backend and data: Node.js, Express.js, FastAPI, REST APIs, webhooks, authentication, role-based access, PostgreSQL, MongoDB, MySQL and Redis.'],
['ai llm genai generative rag embeddings vector langchain langgraph crewai hugging face agents agentic tool calling','AI engineering: LLM integration, prompt engineering, RAG, embeddings, vector search, structured outputs and tool calling. For agents he uses LangGraph, CrewAI and LangChain, and he works with Hugging Face.'],
['automation n8n playwright puppeteer whatsapp email sms social workflows','Automation: n8n, webhooks, Playwright, Puppeteer and scheduled jobs. He built a WhatsApp customer-service chatbot and email, SMS and social media automation.'],
['projects portfolio built ecommerce store order research agent copilot job portal room booking','Projects: an e-commerce platform with order management, a WhatsApp chatbot, email, SMS and social automation, an AI research agent (planner, searcher, reader and writer with a human review gate), a RAG support copilot with tool calling, plus a job portal and a room booking platform.'],
['reliability security safe human review evaluation tracing','He designs for reliability and security: clear tool boundaries, input validation, least privilege, human review for consequential actions, evaluation, tracing and recoverable workflows.'],
['education degree university certification course learning aws','Education: BSc Computer Science, University of Lagos (2014 to 2018). Learning: AWS Cloud Practitioner pathway (2021), Building LLM Applications with RAG (2022), Modern JavaScript and TypeScript Development (2023).'],
['availability hire remote hybrid location relocate uk international language','He is based in Nigeria and open to remote, hybrid or on-site work, including UK and international opportunities. He speaks English at a professional level and references are available on request.'],
['contact email reach linkedin github website sites','Contact: olalekanadeleye@gmail.com, linkedin.com/in/chirpycough, GitHub Chirpycough. Sites: reddo.ng, Chopxng.com and naijastore.com.ng.'],
['docker cloud devops ci cd linux kubernetes deploy','Delivery: Docker, GitHub Actions, CI/CD and Linux, with Kubernetes and observability in his engineering focus.']];
const SYS='You are the portfolio assistant for Adeleye Olalekan Matteaw, a Fullstack AI and Automation Engineer. Answer visitors’ questions in one to four short sentences, in plain text with no markdown, using only the facts below. If the facts do not cover the question, say so and suggest emailing olalekanadeleye@gmail.com. Never invent employers, dates, skills or claims.\n\nFacts:\n'+KB.map(x=>x[1]).join('\n');

const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 8;
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ error: "missing key" });
  const ip = String(req.headers["x-forwarded-for"] || "x").split(",")[0].trim();
  if (limited(ip)) return res.status(429).json({ error: "rate limited" });

  let body = req.body || {};
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const raw = Array.isArray(body.messages) ? body.messages.slice(-7) : [];
  const msgs = raw
    .map(m => ({ role: m && m.role === "assistant" ? "assistant" : "user", content: String((m && m.content) || "").slice(0, 500) }))
    .filter(m => m.content);
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  const clean = [];
  for (const m of msgs) {
    if (clean.length && clean[clean.length - 1].role === m.role) clean[clean.length - 1] = m;
    else clean.push(m);
  }
  if (!clean.length || clean[clean.length - 1].role !== "user") return res.status(400).json({ error: "bad request" });

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.MODEL || "claude-haiku-5-5",
        max_tokens: 300,
        system: SYS,
        messages: clean,
      }),
    });
    if (!r.ok) return res.status(502).json({ error: "upstream" });
    const d = await r.json();
    const text = (d.content || []).filter(b => b.type === "text").map(b => b.text).join("").trim();
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(502).json({ error: "upstream" });
  }
};
