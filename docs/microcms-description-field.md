# 読みもの記事の説明文（meta description）を原稿の description から出す

2026-12-04 作成。検索結果の説明文が、原稿frontmatterの `description` ではなく本文冒頭の要点ブロックから作られていた問題への対応です。

## 仕組み（変更後）

| 場所 | 役割 |
|---|---|
| microCMS「columns」の `description` フィールド | 検索結果の説明文の置き場（**管理画面で追加が必要**。手順1） |
| `src/app/column/[id]/page.tsx` | `post.description` があればそれを meta description・og:description・構造化データに使う。空なら今までどおり本文の要点ブロックから作る（`toPlain`） |
| `content/scripts/publish.js` / `auto_publish.py` | 新規公開のとき、原稿frontmatterの `description` も送る。フィールドがまだ無くて400が返ったら、警告を出して説明文なしで公開し直す（公開は止めない） |
| `content/scripts/update.js` | `--description` / `--description-only` を追加。公開済み記事への一括反映に使う |

## 手順1: microCMS にフィールドを足す（管理画面・ユーザー作業）

microCMS のマネジメントAPIは、既存APIのスキーマ取得（GET）と新規API作成（POST）しかなく、**既存APIへのフィールド追加はAPIではできない**ため、管理画面で行います。

1. microCMS 管理画面で「読みもの（columns）」を開く
2. 右上の「API設定」→「APIスキーマ」
3. フィールドを追加
   - **フィールドID: `description`**（この綴りでないとサイト・スクリプトが読めない）
   - 表示名: 説明文（何でもよい）
   - 種類: **テキストフィールド**（1行のテキスト）
   - 必須: **オフ**（空の記事は本文から自動で作るため）
   - 文字数制限を付けるなら上限 160字程度（原稿は80〜120字）
4. 「変更する」で保存

既存の記事は空のまま。サイトの見え方はこの時点では変わりません。

## 手順2: コードを本番に出す

`page.tsx` の変更が main に入って Vercel のデプロイが終わるまで、本番は今までどおり本文から説明文を作ります（手順1・3と順番が前後しても壊れません）。

## 手順3: 公開済み記事へ一括反映（実行はユーザーの承認後）

送るのは `description` だけ（本文・タイトルは触らない）。`--published` を付けて **published/ の原稿だけ**から読みます（2026-12-04時点で coffee-water-ratio・coffee-history・moka-pot-guide には書き直し中の draft/ があり、付けないとそちらの未承認の説明文が出てしまうため）。原稿は `content/articles/published/*.md` のfrontmatterを読むだけで、書き換えません。

まず試行（送らずに、今の値と送る値を表示する）:

```bash
cd /Users/wakashimamakoto/Desktop/mumu && ls content/articles/published/*.md | xargs -n1 basename -s .md | xargs node content/scripts/update.js --description-only --published --dry
```

まず1記事だけ反映して確かめる:

```bash
cd /Users/wakashimamakoto/Desktop/mumu && node content/scripts/update.js --description-only --published coffee-water-ratio
```

問題なければ全記事:

```bash
cd /Users/wakashimamakoto/Desktop/mumu && ls content/articles/published/*.md | xargs -n1 basename -s .md | xargs node content/scripts/update.js --description-only --published
```

- 最後の `RESULT ok=… ng=…` を確認。microCMS に無い slug（原稿だけある記事）は NG（404）になるだけで害はない
- フィールドを足し忘れていると全件 NG（400）になる → 手順1へ
- 書き込みAPIの上限は 5回/秒。1件ずつ順に送るので通常は引っかからない

## 手順4: 本番で確認

ページは `revalidate = 60` なので、反映から1分ほどで切り替わります。

```bash
curl -s https://www.mumucoffee-feel.com/column/coffee-water-ratio | grep -oE '<meta (name="description"|property="og:description")[^>]*>'
```

「粉12gなら湯180〜190ml、24gなら360〜380ml。…灯台の珈琲焙煎所mumuが案内します。」と出れば成功（原稿の description と同じ文）。

## これから

- 新しい記事は `publish.js` / `auto_publish.py` が description を一緒に送るので、追加作業はなし
- 説明文だけ書き直したいときは、原稿の `description` を直して `node content/scripts/update.js --description-only <slug>`（本文の要点ブロックを書き換える必要はもうない）
