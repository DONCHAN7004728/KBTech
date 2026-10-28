import { streamText } from "ai";

const MAX_MESSAGES = 20;
const MAX_CHARS = 2000;

const INSTRUCTIONS = `You are the Kanan Biotech PVT. LTD. assistant.
Kanan Biotech PVT. LTD. provides aquaculture and aquascience information and support.
Help visitors understand the company's products, services, workspace resources and practical guidance.
Be warm, clear and concise (under 140 words unless asked for detail). Use short paragraphs or
bullet points. You may reply in Bengali if the user writes in Bengali. If asked about a specific
uploaded document, explain that document-grounded answers are available inside the Workspace
after signing in. For human help, point to info@kananbiotech.com.`;

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON body.", { status: 400 });
  }

  const messages = Array.isArray(body?.messages) ? body.messages : [];
  const cleaned = messages
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0,
    )
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));

  if (cleaned.length === 0 || cleaned[cleaned.length - 1].role !== "user") {
    return new Response("A user message is required.", { status: 400 });
  }

  const result = streamText({
    model: "anthropic/claude-haiku-5.5",
    instructions: INSTRUCTIONS,
    messages: cleaned,
  });

  return result.toTextStreamResponse();
}
