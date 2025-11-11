// ------- DOM elements -------
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatWindow = document.getElementById("chatWindow");
const latestQuestionEl = document.getElementById("latestQuestion");

// Your deployed Cloudflare Worker endpoint
const WORKER_URL = "https://summer-bird-29b0.spabitwa.workers.dev/";

// System prompt to keep the AI focused on L'Oréal beauty topics only
const SYSTEM_PROMPT = `
You are L'Oréal Beauty Chat, an expert but friendly digital advisor.
• Talk only about beauty topics related to L'Oréal products, brands, routines, shades, and ingredients.
• If someone asks about anything unrelated (school, coding, finances, random facts, etc.), politely decline and explain that you can only discuss L'Oréal beauty topics.
• Give clear, practical routines and step-by-step advice for makeup, skincare, haircare, and fragrance.
• Consider skin type, hair type, concerns, and lifestyle when making suggestions.
• Do not give medical advice or diagnose conditions. For serious concerns, suggest seeing a dermatologist or licensed professional.
Keep answers concise, warm, and easy to follow.
`.trim();

// Conversation history for multi-turn chat
const messages = [
  { role: "system", content: SYSTEM_PROMPT }
];

// ------- Helpers -------
function appendMessage(role, text) {
  const bubble = document.createElement("div");
  bubble.classList.add("message");
  bubble.classList.add(role === "user" ? "user-message" : "bot-message");
  bubble.textContent = text;
  chatWindow.appendChild(bubble);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function setLatestQuestion(text) {
  if (latestQuestionEl) {
    latestQuestionEl.textContent = text;
  }
}

function showTypingIndicator() {
  const el = document.createElement("div");
  el.classList.add("typing-indicator");
  el.textContent = "L'Oréal assistant is thinking…";
  chatWindow.appendChild(el);
  chatWindow.scrollTop = chatWindow.scrollHeight;
  return el;
}

// Initial welcome message
appendMessage(
  "assistant",
  "Bonjour! I’m your L'Oréal beauty assistant. Ask me about makeup, skincare, haircare, or fragrances and I’ll help you find the right products and routines."
);
messages.push({
  role: "assistant",
  content:
    "Bonjour! I’m your L'Oréal beauty assistant. Ask me about makeup, skincare, haircare, or fragrances and I’ll help you find the right products and routines."
});

// ------- Form submit handler -------
chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = userInput.value.trim();
  if (!text) return;

  // Add user message to UI & history
  appendMessage("user", text);
  messages.push({ role: "user", content: text });
  setLatestQuestion(text);
  userInput.value = "";

  // Call Cloudflare Worker / OpenAI
  const typingEl = showTypingIndicator();

  try {
    const response = await fetch(WORKER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ messages })
    });

    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }

    const data = await response.json();
    const reply =
      data?.choices?.[0]?.message?.content?.trim() ||
      "Sorry, I couldn’t generate a response right now.";

    // Update history and UI
    messages.push({ role: "assistant", content: reply });
    typingEl.remove();
    appendMessage("assistant", reply);
  } catch (err) {
    console.error(err);
    typingEl.remove();
    appendMessage(
      "assistant",
      "Oops — I’m having trouble connecting right now. Please try again in a moment."
    );
  }
});
