# HoiPoi

Polygon Amoy テストネット上の NFT を、ブラウザから「見る・発行する・更新する」ための DApp です。
ウォレット（MetaMask など）を接続すると、3つのタブで操作できます。

[RainbowKit](https://rainbowkit.com) + [wagmi](https://wagmi.sh) + [Next.js](https://nextjs.org/) の構成で、`create-rainbowkit` で生成したプロジェクトをもとにしています。NFT データの取得には Alchemy SDK を使っています。

## できること

| タブ | 内容 |
|---|---|
| 🖼️ NFTを見る | コントラクトアドレスとトークンIDを指定して、特定の NFT を検索します。接続中のウォレットが持っている NFT の一覧も表示できます。 |
| ✨ NFTを発行する | コントラクトアドレスとメタデータ JSON の URL を指定して、接続中のウォレット宛に NFT を発行します（`safeMint`）。 |
| 🔄 NFTを更新する | コントラクトアドレス・トークンID・新しい JSON の URL を指定して、発行済み NFT のメタデータ URL を書き換えます（`setTokenURI`）。 |

そのほかの動作は次のとおりです。

- NFT はカードで表示され、画像・名前・コントラクト名・コントラクトアドレス・トークンID・説明文を確認できます。
- カードをクリックすると拡大表示になり、メタデータ JSON の各項目（`attributes` は項目ごと）を確認できます。
- 画像の URL が `ipfs://` で始まる場合は、`https://ipfs.io/ipfs/` のゲートウェイ URL に変換して表示します。
- 発行・更新のトランザクションを送信すると、PolygonScan（Amoy）の該当トランザクションへのリンクが表示されます。

## 前提

- 接続先は Polygon Amoy テストネットだけです（`src/pages/_app.tsx` で固定しています）。
- 発行と更新は、次の2つの関数を持つ NFT コントラクトを対象にしています。
  - `safeMint(address to, string uri)`
  - `setTokenURI(uint256 tokenId, string _tokenURI)`
- コントラクトのソースはこのリポジトリに含まれていません。対象コントラクトのアドレスは画面で入力します。

## はじめかた

依存パッケージを入れて、開発サーバーを起動します。

```bash
npm install
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開くと結果を確認できます。

ページは `src/pages/index.tsx` を編集すると変更できます。保存するとページが自動で更新されます。

### 設定

自分の環境で動かすときは、次の値を自分のものに書き換えてください。

| 設定 | 場所 |
|---|---|
| Alchemy の API キー | `src/pages/index.tsx` の `settings.apiKey` |
| WalletConnect の projectId | `src/pages/_app.tsx` の `projectId` |
| 接続先ネットワーク | `src/pages/_app.tsx` の `chains` と、`src/pages/index.tsx` の `settings.network` |

## ファイル構成

| ファイル | 役割 |
|---|---|
| `src/pages/index.tsx` | 画面本体（閲覧・発行・更新の3タブ、NFT カード、拡大表示） |
| `src/pages/_app.tsx` | wagmi と RainbowKit の設定（Amoy に固定） |
| `.github/workflows/nextjs.yml` | GitHub Pages へのデプロイ |

`src/wagmi.ts` と `src/styles/` 以下の CSS は、現在どのページからも読み込まれていません。
ネットワークなどの設定を変えるときは、`src/wagmi.ts` ではなく `src/pages/_app.tsx` を編集してください。

## デプロイ

`main` ブランチに push すると、GitHub Actions（`.github/workflows/nextjs.yml`）が Next.js をビルドして GitHub Pages に公開します。
Actions タブから手動で実行することもできます。

## 参考リンク

- [RainbowKit ドキュメント](https://rainbowkit.com) - ウォレット接続フローのカスタマイズ方法
- [wagmi ドキュメント](https://wagmi.sh) - Ethereum とのやり取りの方法
- [Next.js ドキュメント](https://nextjs.org/docs) - Next.js アプリケーションの作り方
- [RainbowKit の GitHub リポジトリ](https://github.com/rainbow-me/rainbowkit)
