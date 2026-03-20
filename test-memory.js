import { HindsightClient } from "@vectorize-io/hindsight-client";

const client = new HindsightClient({ baseUrl: "http://localhost:8888" });
const BANK = "ai-bar";

async function main() {
  // 1. 記憶を保存（retain）
  console.log("=== retain: 会話を記憶させる ===");
  await client.retain(BANK, "お客さんが「甘いお酒は苦手」と言った。ドライマティーニを注文して気に入っていた。");
  console.log("記憶しました\n");

  // 少し待つ（処理完了を待つ）
  console.log("記憶の処理を待っています...");
  await new Promise((r) => setTimeout(r, 5000));

  // 2. 記憶を検索（recall）
  console.log("=== recall: 記憶を検索する ===");
  const recalled = await client.recall(BANK, "このお客さんの好みは？");
  console.log("検索結果:", JSON.stringify(recalled, null, 2), "\n");

  // 3. 記憶から理解を生成（reflect）
  console.log("=== reflect: 記憶から理解を生成する ===");
  const reflected = await client.reflect(BANK, "このお客さんにおすすめのお酒は？");
  console.log("生成結果:", JSON.stringify(reflected, null, 2));
}

main().catch(console.error);
