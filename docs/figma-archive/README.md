# Figmaの控え（2026-12-20）

Figma（Professional）を解約する前に、デザインファイルの中身を画像と文字で残したもの。
元ファイル: https://www.figma.com/design/oezFoWaa2T50InZGxCEiLM （解約後も閲覧はできる見込み・編集は無料プランの上限次第）

**注意:** これは2026-11-26〜12-02に作った時点のデザイン。公開後の変更（ヘッダーの青い帯、記事の図のリソ版画風、OG画像の青版など）は入っていない。**いまの正本はサイトのコード**。

## 画面（すべて等倍PNG）

### 00-rules-parts（ページ「00 ルールと部品」）
| ファイル | Figmaの名前 |
|---|---|
| parts-components.png | 部品（コンポーネント） |
| design-rules.png | デザインのルール |
| source-assets.png | 素材（元画像） |

### 01-pc（ページ「01 PC」・幅1280）
| ファイル | Figmaの名前 |
|---|---|
| top.png | PC｜トップ |
| bean-detail.png | PC｜豆の詳細 |
| article.png | PC｜読みもの記事 |
| beans-list.png | PC｜豆の一覧 |
| guide.png | PC｜はじめての方へ |
| about.png | PC｜mumuについて |
| column-list.png | PC｜読みもの一覧 |
| 404.png | PC｜404 |
| og-site-1200x630.png | 共有画像｜サイト共通 |
| og-article-1200x630.png | 共有画像｜記事用（タイトルを差し込む） |
| tools-brew.png | PC｜分量計算（/tools/brew） |
| tools-brew-idea2-dot.png | PC｜分量計算 案2（ドット） |
| tools-brew-customize-idea2.png | PC｜分量計算 カスタマイズ（案2） |
| bean-quiz-question.png | PC｜コーヒー豆診断（質問中） |
| bean-quiz-result.png | PC｜コーヒー豆診断（結果） |
| og-quiz-result-1200x630.png | 共有画像｜診断の結果（横長） |
| og-quiz-result-story-1080x1920.png | 共有画像｜診断の結果（縦長・ストーリーズ用） |
| quiz-result-pixel-art-10.png | 結果のドット絵（10通り） |
| study-fv-catch-4ideas.png | 検討｜ファーストビューのキャッチ 4案（→ 案3に決定） |
| study-fv-stamp-4ideas.png | 検討｜トップの青丸スタンプ 4案（案C → 灯台入りのL2に発展） |
| study-fv-lighthouse-mark-2ideas.png | 検討｜ファーストビューの印を灯台ロゴに 2案（→ 案L2に決定） |

### 02-sp（ページ「02 スマホ」・幅390）
top / beans-list / guide / bean-detail / article / about / column-list / menu-open（メニューを開いた状態）/ 404 / tools-brew / tools-brew-idea2-dot / tools-brew-customize-idea2 / bean-quiz-question / bean-quiz-result

### 03-instagram（ページ「03 インスタ」）
| ファイル | Figmaの名前 |
|---|---|
| ig-components.png | 部品（インスタ）: 見出し・ページの印・吹き出し・ボタン・フッター・豆カード・注文の手順・3つの点 |
| highlight-about-00〜07 | ハイライト｜mumuについて（ストーリーズ 1080×1920・8枚） |
| study-A-morning-to-night.png | 案A｜朝から夜へ（絵を背景に） |
| study-B-magazine-big-type.png | 案B｜雑誌のように大きな文字（青と白の交互） |
| study-C-motion-base.png | 案C｜動きの土台（動画は content/sns/instagram/20261202_about/案C/） |

### raw-images（Figmaに入っていた元画像）
| ファイル | リポジトリ内の同じ画像 |
|---|---|
| lighthouse-line-drawing.png | public/v2/lighthouse.png |
| logo-mumu-script.png | public/v2/mumu-script.png |
| tagline-kasure.png | public/v2/tagline.png |
| painting-lighthouse-dusk.jpg | public/v2/asa-e.jpg |
| painting-lighthouse-cliff.jpg | public/v2/yuu-e.jpg |
| painting-lighthouse-night.jpg | public/v2/yoru-e.jpg |
| photo-roaster.jpg | public/images/profile.jpg |
| label-ethiopia.png | （なし・豆のラベル） |
| label-indonesia.png | （なし・豆のラベル） |

## 変数（コレクション「mumu」）
- color/blue `#0404FE` ・ color/white `#FFFFFF` ・ color/pale `#EEF0FF`
- radius/arch-bottom `24` ・ radius/pill `999` ・ stroke/line `2`

## 文字スタイル（20種）
| 名前 | 書体 | 太さ | 大きさ | 行の高さ | 字間 |
|---|---|---|---|---|---|
| Display/XL | Playfair Display | Black | 168 | 86% | -3% |
| Display/L | Playfair Display | Black | 80 | 90% | -2% |
| Display/M | Playfair Display | Black | 56 | 90% | -2% |
| Display/S | Playfair Display | Black | 44 | 90% | -2% |
| Price/L | Playfair Display | Black | 64 | 100% | 0 |
| Price/M | Playfair Display | Black | 34 | 100% | 0 |
| Label/L | Playfair Display | Bold Italic | 22 | 120% | 0 |
| Label/M | Playfair Display | Bold Italic | 18 | 120% | 0 |
| Label/S | Playfair Display | Bold Italic | 15 | 120% | 0 |
| JP Heading/H1 | Zen Old Mincho | Black | 40 | 145% | 2% |
| JP Heading/H2 | Zen Old Mincho | Black | 26 | 145% | 2% |
| JP Heading/H3 | Zen Old Mincho | Black | 20 | 150% | 2% |
| JP Heading/Card | Zen Old Mincho | Bold | 17 | 160% | 2% |
| Body/Article | Zen Kaku Gothic New | Regular | 16 | 200% | 2% |
| Body/Default | Zen Kaku Gothic New | Regular | 15 | 185% | 2% |
| Body/Bold | Zen Kaku Gothic New | Bold | 15 | 185% | 2% |
| Body/Small | Zen Kaku Gothic New | Regular | 13 | 180% | 2% |
| Body/Caption | Zen Kaku Gothic New | Medium | 12 | 170% | 2% |
| UI/Button | Zen Kaku Gothic New | Bold | 15 | 140% | 2% |
| UI/Nav | Zen Kaku Gothic New | Medium | 14 | 140% | 2% |

## 部品（コンポーネント）
- 00ページ: Logo / mumu 手書き、Logo / 灯台の珈琲焙煎所、Illust / 灯台の丸窓、Button（Primary/Outline/White × L/S）、Stamp、Section title、Bean card、Reading card、Info item（Blue/White）、Header / PC、Footer / PC、Notice bar、Stamp / Emblem（回る文字）、Stamp / 灯台の印（回る文字）、Icon / Instagram・YouTube・Podcast
- 03ページ: IG / 見出し、IG / ページの印（位置=1〜7）、IG / 吹き出し、IG / ボタン、IG / フッター、IG / 豆カード、IG / 注文の手順、IG / 3つの点
