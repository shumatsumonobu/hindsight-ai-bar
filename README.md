# hindsight-ai-bar

> 会話を重ねるほど好みを覚えるAIバーテンダー

3回通えば常連扱いしてくれる。

[Hindsight](https://github.com/vectorize-io/hindsight) は AI にセッションをまたいだ記憶を持たせるセルフホスト OSS。会話から事実を自動抽出して構造化してくれるので、DB 設計なしでパーソナライズが作れる。データは全部手元。このリポはそのデモ。

**全部ローカル。全部無料。**

Hindsight（記憶）+ [Ollama](https://ollama.com/)（LLM）+ Node.js

## デモ

**1回目** — 初来店。何も知らない。

```
あなた: おすすめある？
バーテンダー: 今日の気分は、すっきりとしたジンベイアルコールかな？
ちょっとドライなカクテルもいいね！ どんなものがいいか教えてくれる？

あなた: 甘いの苦手なんだよね
バーテンダー: 甘くないものを試してみたい？ レモンサワー、さっぱりと飲めるよ！
```

**2回目** — セッションを切って再起動。覚えてる。

```
あなた: おすすめある？
バーテンダー: うん、さっぱり系のカクテルがおすすめ！レモンサワーはいかがでしょうか？
```

**3回目** — 常連。

```
あなた: おすすめある？
バーテンダー: いつもの？ それとも、何か新しい飲み物を試してみたい気分かな？
お気に入りのレモンサワーはいかがですか？
```

## 仕組み

```
入力 → recall（記憶を検索）→ Ollama（応答生成）→ retain（記憶を保存）→ ループ
```

Hindsight が会話から事実を抽出・構造化してくれる。DB スキーマの設計は不要。

## セットアップ

### 必要なもの

- [Docker](https://www.docker.com/)
- [Ollama](https://ollama.com/)
- [Node.js](https://nodejs.org/) v18+

### 1. モデルを取得

```bash
ollama pull gemma2:2b
```

### 2. Hindsight を起動

```bash
docker run --rm -it --pull always -p 8888:8888 -p 9999:9999 \
  --add-host=host.docker.internal:host-gateway \
  -e HINDSIGHT_API_LLM_PROVIDER=ollama \
  -e HINDSIGHT_API_LLM_MODEL=gemma2:2b \
  -e HINDSIGHT_API_LLM_BASE_URL=http://host.docker.internal:11434/v1 \
  -v $HOME/.hindsight-docker:/home/hindsight/.pg0 \
  ghcr.io/vectorize-io/hindsight:latest
```

### 3. 記憶の箱を作る

```bash
curl -X PUT http://localhost:8888/v1/default/banks/ai-bar \
  -H "Content-Type: application/json" -d "{}"
```

### 4. 起動

```bash
npm install
node bar.js
```

`quit` で終了。再起動しても記憶は残る。

## 注意点

- `gemma2:2b` を CPU で動かすと retain に約30秒かかる。GPU があれば速い
- 小さいモデルなのでたまに英語が混じる
- Hindsight の環境変数を変えれば Anthropic API や OpenAI API にも切り替えられる

## ファイル構成

| ファイル | 説明 |
|---------|------|
| `bar.js` | メインアプリ（AIバーテンダー） |
| `test-memory.js` | Hindsight API の動作確認用スクリプト |

## Author

**shumatsumonobu** — [GitHub](https://github.com/shumatsumonobu) / [X](https://x.com/shumatsumonobu) / [Facebook](https://www.facebook.com/takuya.motoshima.7)

## ライセンス

[MIT](LICENSE)
