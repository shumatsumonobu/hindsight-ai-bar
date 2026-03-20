import readline from "readline";

const HINDSIGHT_URL = "http://localhost:8888";
const OLLAMA_URL = "http://localhost:11434";
const BANK = "ai-bar";
const MODEL = "gemma2:2b";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

// Hindsight: 記憶を保存
async function retain(content) {
  const res = await fetch(`${HINDSIGHT_URL}/v1/default/banks/${BANK}/memories`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ content }] }),
  });
  return res.json();
}

// Hindsight: 記憶を検索
async function recall(query) {
  const res = await fetch(`${HINDSIGHT_URL}/v1/default/banks/${BANK}/memories/recall`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  const data = await res.json();
  return data.results || [];
}

// Ollama: バーテンダーとして回答
async function chat(userMessage, memories) {
  const memoryText = memories.length > 0
    ? memories.map((m) => m.text).join("\n")
    : "No previous memories about this customer.";

  const res = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: "system",
          content: `あなたは居心地のいいバーのバーテンダーです。日本語だけで話してください。英語は使わないでください。
カジュアルで親しみやすい口調で話してください。回答は短めに（3文以内）。

このお客さんについての記憶:
${memoryText}

記憶にある好み・苦手・過去の注文を踏まえて応対してください。記憶にない情報は勝手に作らないでください。`,
        },
        { role: "user", content: userMessage },
      ],
      stream: false,
    }),
  });
  const data = await res.json();
  return data.message.content;
}

async function main() {
  console.log("🍸 AI Bar へようこそ！（quit で終了）\n");

  while (true) {
    const input = await ask("あなた: ");
    if (input.toLowerCase() === "quit") break;

    // 1. 記憶を検索
    const memories = await recall(input);

    // 2. バーテンダーが回答
    const response = await chat(input, memories);
    console.log(`\nバーテンダー: ${response}\n`);

    // 3. 会話を記憶に保存
    await retain(`Customer said: ${input}\nBartender replied: ${response}`);
  }

  rl.close();
  console.log("またのお越しを！");
}

main().catch(console.error);
