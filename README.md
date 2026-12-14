# ttyd-web-ui

Android の Chrome で日本語キーボードを使いながら、画面下のキーで端末を操作できます。ttyd 1.7.7 用です。

## 起動

Debian / Ubuntu で bash、ttyd、curl、python3 が必要です。[Releases](https://github.com/numekudi/ttyd-web-ui/releases) の Assets から `ttyd-web-ui.tar.gz` をダウンロードし、空のディレクトリに展開してください。展開先で次を実行します。Node.js は不要です。Git から取得した場合や Source code をダウンロードした場合は、先に[開発手順](#開発手順)でビルドしてください。

```bash
./start.sh
```

Chrome で http://127.0.0.1:8080/ を開きます。すでに同じポートで ttyd が動いている場合は以下で起動し、ポート番号を 8081 に変更してください。

```bash
PORT=8081 ./start.sh
```

引数で bash の代わりに実行するコマンドを指定できます。例えば tmux が入っていれば以下でセッションを再利用できます。

```bash
./start.sh tmux new-session -A -s mobile
```

起動元の端末で Ctrl+C を押すと停止します。起動するたびにインストール済みの ttyd から一時 Unix ソケット経由で HTML を取得し、toolbar.html を埋め込みます。元の ttyd は変更しません。

書き込み可能なシェルを認証なしで 127.0.0.1 に公開します。Origin チェックは有効ですが、同じ端末から接続できる他のアプリには注意してください。外部へのポート転送は避けてください。

## 操作

起動時は画面下に英字 QWERTY キーボードが表示されます。横向きにするとキーの高さが変わり、幅 720 CSS ピクセル以上では特殊キーが 1 段にまとまります。

| ボタン | 動作 |
| --- | --- |
| ABC | 英字キーボードを表示。もう一度押すと特殊キーだけ残す |
| あ | 英字キーボードを閉じて Android の入力欄にフォーカス。端末で選択中のキーボードを呼び出す |
| ⌄ / ⌃ | キーボードを隠す / 再表示する |
| Shift | 次の 1 文字を大文字または数字段の記号にする |
| #+= / abc | 記号と英字を切り替える |
| Ctrl / Alt | 次の英字・矢印・Home・End と組み合わせる。もう一度押すと解除 |
| ^C | Ctrl+C を送信する |

例えば Ctrl を押してから c をタップすると、実行中のコマンドに Ctrl+C を送れます。特殊キーだけの表示でも Ctrl または Alt を押すと英字一覧が開きます。

「あ」は Android の入力言語を変更しません。Gboard を日本語に設定しておくと英字キーボードと行き来できます。日本語変換は切り替え前に確定してください。Gboard の実機動作は未確認です。

## 開発手順

Node.js 24 と pnpm 11 を使用します。Svelte 5 と TypeScript で書いた UI を Vite で単一の HTML 断片にまとめます。

```bash
pnpm install --frozen-lockfile
pnpm check
pnpm build
./start.sh
```

UI を変更したら再ビルドして再起動します。起動スクリプトは同じディレクトリの `toolbar.html` を優先し、なければ `dist/toolbar.html` を読み込みます。配布ファイルは開発ディレクトリとは別の場所に展開してください。

ビルド後に `pnpm test` で Playwright のテストを実行できます。Google Chrome が必要です。127.0.0.1 のポート 17683 で受信したバイト列と、モバイル表示でのサイズ変更・開閉を確認します。

## リリース

`pnpm run release` は型チェック、ビルド、圧縮と展開、展開したファイルのテストを順に実行します。成功すると `dist/ttyd-web-ui.tar.gz` ができます。このコマンドは公開しません。`dist/` は Git 管理対象外です。

公開するコミットにタグを付けて push すると、GitHub Actions が同じ手順を実行し、成功した場合に GitHub Releases にアーカイブを添付して公開します。例として v0.1.0 を公開する場合は次のようにします。

```bash
git tag v0.1.0
git push origin v0.1.0
```
