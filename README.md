# みのり攻略メモ（GitHub Pages用 静的攻略Wiki）

対話で言語化した攻略記事（Markdown）をメインに、Arcana Lab の対戦データ（`data/arcana_data.json`）を別枠のデータ室で参照できる軽量な静的サイトです。ビルド不要でそのまま GitHub Pages で公開できます。

## GitHub Pages での公開手順

1. GitHub で新しいリポジトリ（例：`minori-wiki`）を作成する。
2. このフォルダの中身をリポジトリに push する。
   ```bash
   git init
   git add .
   git commit -m "Initial minori wiki"
   git branch -M main
   git remote add origin https://github.com/<あなたのID>/minori-wiki.git
   git push -u origin main
   ```
3. GitHub リポジトリの **Settings → Pages** を開き、Source を **Deploy from a branch**、Branch を **main / (root)** にして Save。
4. 数十秒後、`https://<あなたのID>.github.io/minori-wiki/` からPCでもスマホでも閲覧できます。

## ローカルで確認する場合

`fetch()` で Markdown と JSON を読み込むため、ローカルで開くときは簡易サーバーを起動します。

```bash
python3 -m http.server 8000
# ブラウザで http://localhost:8000 を開く
```

## 今後の更新方法

- **攻略記事の更新**：`content/minori.md` や `content/matchups/*.md` を編集して `git push` するだけ。
- **データの更新**：`data/arcana_data.json` を差し替えて `git push` するとデータ室とサイドバー勝率が自動更新されます。
