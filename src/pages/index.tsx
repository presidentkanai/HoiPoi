import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount, useWriteContract } from 'wagmi';
import { useState } from 'react';
import { Alchemy, Network } from 'alchemy-sdk';

// 🌟 Alchemyの設定
const settings = {
  apiKey: "YZDMzidi9ZrZYerpOncqg", 
  network: Network.MATIC_AMOY,
};
const alchemy = new Alchemy(settings);

// 🌟 スマートコントラクトの設計図（ABI）
const contractABI = [
  {
    "inputs": [
      { "internalType": "address", "name": "to", "type": "address" },
      { "internalType": "string", "name": "uri", "type": "string" }
    ],
    "name": "safeMint",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "tokenId", "type": "uint256" },
      { "internalType": "string", "name": "_tokenURI", "type": "string" }
    ],
    "name": "setTokenURI",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

// 🌟 どんな画像でも見つけ出して、表示できるURLに変換する魔法の関数 🌟
const resolveImageUrl = (nft: any) => {
  if (nft.image?.cachedUrl) return nft.image.cachedUrl;
  
  let rawUrl = nft.image?.originalUrl || nft.raw?.metadata?.image || nft.raw?.metadata?.image_url;
  
  if (!rawUrl) return "https://via.placeholder.com/300?text=No+Image";
  
  // URLが「ipfs://」で始まっていたら、ブラウザで読めるゲートウェイURLに変換する
  if (rawUrl.startsWith("ipfs://")) {
    return rawUrl.replace("ipfs://", "https://ipfs.io/ipfs/");
  }
  
  return rawUrl;
};

export default function Home() {
  const { address, isConnected } = useAccount();
  
  // タブの切り替え状態
  const [activeTab, setActiveTab] = useState<'view' | 'mint' | 'update'>('view');

  // --- 閲覧（View）用の状態 ---
  const [nfts, setNfts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchContract, setSearchContract] = useState("");
  const [searchTokenId, setSearchTokenId] = useState("");
  const [searchedNft, setSearchedNft] = useState<any>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [selectedNft, setSelectedNft] = useState<any>(null);

  // --- 発行（Mint）用の状態 ---
  const [mintContract, setMintContract] = useState("");
  const [mintURI, setMintURI] = useState(""); 

  // --- 更新（Update）用の状態 ---
  const [updateContract, setUpdateContract] = useState("");
  const [updateTokenId, setUpdateTokenId] = useState("");
  const [updateURI, setUpdateURI] = useState("");
  
  const [txAction, setTxAction] = useState<'mint' | 'update' | null>(null);

  // ブロックチェーン書き込み用のフック
  const { writeContract, isPending, isSuccess, data: txHash } = useWriteContract();

  // --- 閲覧用の関数 ---
  const fetchMyNFTs = async () => {
    if (!address) return;
    setLoading(true);
    setSearchedNft(null); 
    try {
      const fetchedNfts = await alchemy.nft.getNftsForOwner(address);
      setNfts(fetchedNfts.ownedNfts);
    } catch (error) {
      console.error("NFT取得エラー:", error);
    } finally {
      setLoading(false);
    }
  };

  const searchSpecificNFT = async () => {
    if (!searchContract || !searchTokenId) return;
    setSearchLoading(true);
    setSearchError("");
    setSearchedNft(null);
    setNfts([]); 
    try {
      const nft = await alchemy.nft.getNftMetadata(searchContract, searchTokenId);
      setSearchedNft(nft);
    } catch (error) {
      console.error("検索エラー:", error);
      setSearchError("NFTが見つかりませんでした。");
    } finally {
      setSearchLoading(false);
    }
  };

  const handleReset = () => {
    setNfts([]);
    setSearchedNft(null);
    setSearchContract("");
    setSearchTokenId("");
    setSearchError("");
    setSelectedNft(null);
  };

  // --- 発行用の関数 ---
  const handleMint = () => {
    if (!mintContract || !mintURI) {
      alert("コントラクトアドレスとURIを入力してください！");
      return;
    }
    setTxAction('mint');
    try {
      writeContract({
        address: mintContract as `0x${string}`,
        abi: contractABI,
        functionName: 'safeMint',
        args: [address, mintURI], 
      });
    } catch (error) {
      console.error("発行エラー:", error);
    }
  };

  // --- 更新用の関数 ---
  const handleUpdate = () => {
    if (!updateContract || !updateTokenId || !updateURI) {
      alert("すべての項目を入力してください！");
      return;
    }
    setTxAction('update');
    try {
      writeContract({
        address: updateContract as `0x${string}`,
        abi: contractABI,
        functionName: 'setTokenURI',
        args: [BigInt(updateTokenId), updateURI], 
      });
    } catch (error) {
      console.error("更新エラー:", error);
    }
  };

  // --- NFTカードの描画パーツ ---
  const renderNFTCard = (nft: any, index: number, isLarge: boolean = false) => {
    const metadata = nft.raw?.metadata || nft.rawMetadata || {};

    // 🌟 ここが今回の変更ポイント！ 🌟
    // メタデータの中身が空っぽ（取得できなかった場合）は、ここで処理を止めて何も表示しない（nullを返す）
    if (Object.keys(metadata).length === 0) {
      return null;
    }

    const description = metadata.description || "説明文がありません。";
    const imageHeight = isLarge ? '450px' : '250px'; 
    const fontSizeTitle = isLarge ? '28px' : '20px'; 

    return (
      <div 
        key={index} 
        style={{ width: '100%', border: '1px solid #eaeaea', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 10px rgba(0,0,0,0.08)', backgroundColor: 'white', textAlign: 'left', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
        onClick={() => setSelectedNft(nft)}
        onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 8px 15px rgba(0,0,0,0.12)'; }}
        onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.08)'; }}
      >
        {/* 最強の画像取得関数を使っています！ */}
        <img src={resolveImageUrl(nft)} alt={nft.name} style={{ width: '100%', height: imageHeight, objectFit: 'cover' }} />
        
        <div style={{ padding: isLarge ? '30px' : '20px' }}>
          <h3 style={{ margin: '0 0 5px 0', fontSize: fontSizeTitle }}>{nft.name || "名前なし"}</h3>
          <p style={{ margin: 0, fontSize: isLarge ? '14px' : '12px', color: '#888', marginBottom: '15px' }}>{nft.contract.name}</p>

          {/* 説明の上に1行ずつコントラクトとIDを表示するコーナー */}
          <div style={{ marginBottom: '15px', padding: '10px', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '11px', color: '#475569', wordBreak: 'break-all' }}>
            <div style={{ marginBottom: '4px' }}>
              <span style={{ fontWeight: 'bold', color: '#334155' }}>Contract:</span> {nft.contract.address}
            </div>
            <div>
              <span style={{ fontWeight: 'bold', color: '#334155' }}>Token ID:</span> {nft.tokenId}
            </div>
          </div>

          <div style={{ marginBottom: '10px' }}>
            <p style={{ fontSize: '12px', fontWeight: 'bold', color: '#555', margin: '0 0 5px 0' }}>📝 説明</p>
            <p style={{ fontSize: isLarge ? '16px' : '14px', color: '#333', margin: 0, lineHeight: '1.6', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{description}</p>
          </div>
          <p style={{ fontSize: '12px', color: '#0070f3', fontWeight: 'bold', margin: '15px 0 0 0' }}>クリックして詳細を見る 🔍</p>
        </div>
      </div>
    );
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif', maxWidth: '1000px', margin: '0 auto', backgroundColor: '#f9fafb', minHeight: '100vh', textAlign: 'center', position: 'relative' }}>
      
      {/* ヘッダー */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1 style={{ margin: 0, fontSize: '24px' }}>My NFT DApp 🎨</h1>
        <ConnectButton />
      </div>

      {/* 3つのタブメニュー */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginBottom: '40px', flexWrap: 'wrap' }}>
        <button 
          onClick={() => setActiveTab('view')}
          style={{ padding: '12px 25px', fontSize: '16px', fontWeight: 'bold', borderRadius: '30px', cursor: 'pointer', transition: '0.2s', backgroundColor: activeTab === 'view' ? '#0070f3' : '#e2e8f0', color: activeTab === 'view' ? 'white' : '#64748b', border: 'none', boxShadow: activeTab === 'view' ? '0 4px 10px rgba(0, 112, 243, 0.3)' : 'none' }}
        >
          🖼️ NFTを見る
        </button>
        <button 
          onClick={() => setActiveTab('mint')}
          style={{ padding: '12px 25px', fontSize: '16px', fontWeight: 'bold', borderRadius: '30px', cursor: 'pointer', transition: '0.2s', backgroundColor: activeTab === 'mint' ? '#10b981' : '#e2e8f0', color: activeTab === 'mint' ? 'white' : '#64748b', border: 'none', boxShadow: activeTab === 'mint' ? '0 4px 10px rgba(16, 185, 129, 0.3)' : 'none' }}
        >
          ✨ NFTを発行する
        </button>
        <button 
          onClick={() => setActiveTab('update')}
          style={{ padding: '12px 25px', fontSize: '16px', fontWeight: 'bold', borderRadius: '30px', cursor: 'pointer', transition: '0.2s', backgroundColor: activeTab === 'update' ? '#f59e0b' : '#e2e8f0', color: activeTab === 'update' ? 'white' : '#64748b', border: 'none', boxShadow: activeTab === 'update' ? '0 4px 10px rgba(245, 158, 11, 0.3)' : 'none' }}
        >
          🔄 NFTを更新する
        </button>
      </div>

      {!isConnected ? (
        <p style={{ marginTop: '50px', fontSize: '18px', color: '#555' }}>
          機能を利用するには右上のボタンからメタマスクを接続してください
        </p>
      ) : (
        <>
          {/* =========================================
              🖼️ 閲覧（View）モード
          ========================================= */}
          {activeTab === 'view' && (
             <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
             
             {/* 検索コーナー */}
             <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginBottom: '40px', textAlign: 'left' }}>
               <h2 style={{ fontSize: '18px', marginTop: 0 }}>🔍 特定のNFTを検索</h2>
               <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                 <input type="text" placeholder="コントラクトアドレス" value={searchContract} onChange={(e) => setSearchContract(e.target.value)} style={{ flex: 2, padding: '10px', borderRadius: '8px', border: '1px solid #ccc', minWidth: '250px' }} />
                 <input type="text" placeholder="ID" value={searchTokenId} onChange={(e) => setSearchTokenId(e.target.value)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #ccc', minWidth: '80px' }} />
                 <button onClick={searchSpecificNFT} style={{ padding: '10px 20px', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>検索</button>
                 <button onClick={handleReset} style={{ padding: '10px 20px', backgroundColor: '#64748b', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>リセット</button>
               </div>
               {searchLoading && <p style={{ marginTop: '15px' }}>検索中... ⏳</p>}
               {searchError && <p style={{ color: 'red', marginTop: '15px' }}>{searchError}</p>}
             </div>

             {/* 検索結果 */}
             {searchedNft && (
               <div style={{ marginTop: '40px', marginBottom: '60px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                 <p style={{ fontWeight: 'bold', color: '#10b981', fontSize: '1.4em', marginBottom: '20px' }}>✅ 見つかりました！（クリックで拡大）</p>
                 <div style={{ width: '100%', maxWidth: '600px' }}>{renderNFTCard(searchedNft, 0, true)}</div>
               </div>
             )}

             <hr style={{ border: 'none', borderTop: '2px dashed #ccc', marginBottom: '40px' }} />

             {/* 一覧表示 */}
             <button onClick={fetchMyNFTs} style={{ padding: '15px 30px', fontSize: '18px', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', marginBottom: '30px', fontWeight: 'bold' }}>自分のNFT一覧を表示する！</button>
             {loading && <p style={{ fontSize: '18px' }}>NFTを探しています... 🔍</p>}
             
             {/* 🌟 一覧表示のグリッド 🌟 */}
             {/* メタデータが空のNFTは null を返すため、自動的にスキップされて綺麗に表示されます */}
             <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '25px', textAlign: 'left' }}>
               {nfts.map((nft, i) => renderNFTCard(nft, i, false))}
             </div>
           </div>
          )}

          {/* =========================================
              ✨ 発行（Mint）モード
          ========================================= */}
          {activeTab === 'mint' && (
            <div style={{ animation: 'fadeIn 0.3s ease-out', maxWidth: '600px', margin: '0 auto', backgroundColor: 'white', padding: '40px', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', textAlign: 'left' }}>
              <h2 style={{ fontSize: '24px', margin: '0 0 10px 0', color: '#10b981', textAlign: 'center' }}>🪄 新しいNFTを発行する</h2>
              <p style={{ color: '#666', textAlign: 'center', marginBottom: '30px', fontSize: '14px' }}>あなたのウォレット宛に新しいNFTを発行します。</p>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', color: '#333' }}>1. コントラクトアドレス</label>
                <input type="text" placeholder="例: 0x1234567890abcdef..." value={mintContract} onChange={(e) => setMintContract(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '16px', boxSizing: 'border-box' }} />
              </div>

              <div style={{ marginBottom: '30px' }}>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', color: '#333' }}>2. JSONファイルのURL</label>
                <input type="text" placeholder="例: https://ipfs.io/ipfs/Qm..." value={mintURI} onChange={(e) => setMintURI(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '16px', boxSizing: 'border-box' }} />
              </div>

              <button onClick={handleMint} disabled={isPending} style={{ width: '100%', padding: '15px', fontSize: '18px', fontWeight: 'bold', border: 'none', borderRadius: '8px', cursor: isPending ? 'not-allowed' : 'pointer', backgroundColor: isPending ? '#94a3b8' : '#10b981', color: 'white', transition: '0.2s' }}>
                {isPending ? 'メタマスクで承認してください... ⏳' : 'この内容でNFTを発行する！ ✨'}
              </button>

              {isSuccess && txAction === 'mint' && (
                <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '8px', textAlign: 'center' }}>
                  <p style={{ color: '#059669', fontWeight: 'bold', margin: '0 0 10px 0' }}>🎉 発行のトランザクションが送信されました！</p>
                  <a href={`https://amoy.polygonscan.com/tx/${txHash}`} target="_blank" rel="noreferrer" style={{ color: '#10b981', fontSize: '14px', textDecoration: 'underline' }}>PolygonScanで確認する</a>
                </div>
              )}
            </div>
          )}

          {/* =========================================
              🔄 更新（Update）モード
          ========================================= */}
          {activeTab === 'update' && (
            <div style={{ animation: 'fadeIn 0.3s ease-out', maxWidth: '600px', margin: '0 auto', backgroundColor: 'white', padding: '40px', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', textAlign: 'left' }}>
              <h2 style={{ fontSize: '24px', margin: '0 0 10px 0', color: '#f59e0b', textAlign: 'center' }}>🔄 NFTのデータを更新する</h2>
              <p style={{ color: '#666', textAlign: 'center', marginBottom: '30px', fontSize: '14px' }}>すでに発行済みのNFTのJSON（画像やステータス）を書き換えます。</p>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', color: '#333' }}>1. コントラクトアドレス</label>
                <input type="text" placeholder="例: 0x1234567890abcdef..." value={updateContract} onChange={(e) => setUpdateContract(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '16px', boxSizing: 'border-box' }} />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', color: '#333' }}>2. トークンID</label>
                <input type="number" placeholder="例: 1" value={updateTokenId} onChange={(e) => setUpdateTokenId(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '16px', boxSizing: 'border-box' }} />
              </div>

              <div style={{ marginBottom: '30px' }}>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', color: '#333' }}>3. 新しいJSONのURL</label>
                <input type="text" placeholder="例: https://ipfs.io/ipfs/Qm..." value={updateURI} onChange={(e) => setUpdateURI(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '16px', boxSizing: 'border-box' }} />
              </div>

              <button onClick={handleUpdate} disabled={isPending} style={{ width: '100%', padding: '15px', fontSize: '18px', fontWeight: 'bold', border: 'none', borderRadius: '8px', cursor: isPending ? 'not-allowed' : 'pointer', backgroundColor: isPending ? '#94a3b8' : '#f59e0b', color: 'white', transition: '0.2s' }}>
                {isPending ? 'メタマスクで承認してください... ⏳' : 'この内容でNFTを更新する！ 🔄'}
              </button>

              {isSuccess && txAction === 'update' && (
                <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', textAlign: 'center' }}>
                  <p style={{ color: '#d97706', fontWeight: 'bold', margin: '0 0 10px 0' }}>🎉 更新のトランザクションが送信されました！</p>
                  <a href={`https://amoy.polygonscan.com/tx/${txHash}`} target="_blank" rel="noreferrer" style={{ color: '#f59e0b', fontSize: '14px', textDecoration: 'underline' }}>PolygonScanで確認する</a>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* === 🌟 拡大表示（モーダル） === */}
      {selectedNft && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '40px', boxSizing: 'border-box', backdropFilter: 'blur(5px)' }} onClick={() => setSelectedNft(null)}>
          <div style={{ backgroundColor: 'white', borderRadius: '20px', maxWidth: '1000px', width: '100%', maxHeight: '90vh', overflowY: 'auto', position: 'relative', boxShadow: '0 20px 40px rgba(0,0,0,0.3)', textAlign: 'left', animation: 'fadeIn 0.3s ease-out' }} onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setSelectedNft(null)} style={{ position: 'absolute', top: '20px', right: '20px', width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(0,0,0,0.1)', border: 'none', fontSize: '24px', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1001, color: '#333' }}>×</button>
            <div style={{ display: 'flex', flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 500px', backgroundColor: '#000', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '500px' }}>
                <img src={resolveImageUrl(selectedNft)} alt={selectedNft.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
              <div style={{ flex: '1 1 400px', padding: '40px' }}>
                <h2 style={{ fontSize: '32px', margin: '0 0 10px 0' }}>{selectedNft.name || "名前なし"}</h2>
                <p style={{ margin: 0, fontSize: '16px', color: '#888', marginBottom: '20px' }}>{selectedNft.contract.name}</p>
                <div style={{ marginTop: '30px' }}>
                  <p style={{ fontSize: '14px', fontWeight: 'bold', color: '#555', margin: '0 0 10px 0' }}>📊 JSONデータ詳細</p>
                  <div style={{ backgroundColor: '#f8fafc', borderRadius: '8px', padding: '15px', border: '1px solid #e2e8f0' }}>
                    {Object.entries(selectedNft.raw?.metadata || selectedNft.rawMetadata || {}).map(([key, value], index) => (
                      <div key={index} style={{ padding: '10px 0', borderBottom: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 'bold', color: '#2563eb', fontSize: '13px', marginBottom: '6px' }}>{key}</span>
                        <div style={{ fontSize: '14px', color: '#334155', wordBreak: 'break-all' }}>
                          {key === 'attributes' && Array.isArray(value) ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                              {value.map((attr: any, attrIndex: number) => (
                                <div key={attrIndex} style={{ display: 'flex', alignItems: 'center', backgroundColor: '#e2e8f0', padding: '8px 12px', borderRadius: '6px' }}><span style={{ fontWeight: 'bold', color: '#0f172a', minWidth: '100px' }}>{attr.trait_type}</span><span style={{ color: '#64748b', marginRight: '10px' }}>:</span><span style={{ color: '#0f172a' }}>{String(attr.value)}</span></div>
                              ))}
                            </div>
                          ) : typeof value === 'object' ? (<span style={{ fontFamily: 'monospace' }}>{JSON.stringify(value)}</span>) : (<span style={{ fontFamily: 'monospace' }}>{String(value)}</span>)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
}