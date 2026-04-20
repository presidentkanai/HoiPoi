import '@rainbow-me/rainbowkit/styles.css';
import type { AppProps } from 'next/app';
import { getDefaultConfig, RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { polygonAmoy } from 'wagmi/chains'; // 🌟 ここでAmoyテストネットだけを呼び出します
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// ==========================================
// 🌟 Wagmi と RainbowKit の大元設定
// ==========================================
const config = getDefaultConfig({
  appName: 'HoiPoi Motorsports NFT',
  // ※ WalletConnectのプロジェクトID（取得している場合はここに入力します。テスト環境なら適当な文字列でも動く場合があります）
  projectId: 'f895f624782705b2a5db87aa87a03434', 
  
  // 🌟 最大のポイント：選べるネットワークを「Amoyだけ」に強制固定！
  chains: [polygonAmoy], 
  
  // Next.js (App Router または Pages Router) を使っているための設定
  ssr: true, 
});

// データ取得用のキャッシュ管理ツール（Wagmi v2の必須アイテム）
const queryClient = new QueryClient();

export default function App({ Component, pageProps }: AppProps) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        {/* 🌟 最初からAmoyを選択状態にする設定 */}
        <RainbowKitProvider initialChain={polygonAmoy}>
          <Component {...pageProps} />
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}