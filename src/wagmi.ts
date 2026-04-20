import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { mainnet, polygon, sepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'My NFT Marketplace',
  projectId: 'YZDMzidi9ZrZYerpOncqg', // 先ほど取得したID
  chains: [mainnet, polygon, sepolia],
  ssr: true, // App Router(SSR)を利用する場合は必須
});