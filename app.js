// app.js

const mintBtn = document.getElementById('mintBtn');
const jsonPreview = document.getElementById('jsonPreview');

// PinataのAPIキー（本来はバックエンドで処理すべきですが、テスト用にこちらに記載）
// ※ 本番環境では必ずサーバーサイドに隠してください
const PINATA_API_KEY = "2fbd145864c76497e525";
const PINATA_SECRET_KEY = "c5e460075c13313a0c13c7b4cac6483daf3c29a2036479c21fb18535510b9d5d";

// 1. メタデータをIPFSにアップロードする関数
async function uploadToIPFS(file, metadata) {
    const formData = new FormData();
    formData.append('file', file);

    // 画像のアップロード
    const imageRes = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
        method: 'POST',
        headers: {
            'pinata_api_key': PINATA_API_KEY,
            'pinata_secret_api_key': PINATA_SECRET_KEY
        },
        body: formData
    });
    const imageData = await imageRes.json();
    const imageHash = imageData.IpfsHash;

    // メタデータJSONの作成
    const nftMetadata = {
        name: `Car NFT: ${metadata.carNumber}`,
        description: `${metadata.ownerName}さんの愛車NFTです。`,
        image: `ipfs://${imageHash}`,
        attributes: [
            { "trait_type": "Owner", "value": metadata.ownerName },
            { "trait_type": "Color", "value": metadata.bodyColor },
            { "trait_type": "Number", "value": metadata.carNumber }
        ]
    };

    // JSONをIPFSにアップロード
    const jsonRes = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'pinata_api_key': PINATA_API_KEY,
            'pinata_secret_api_key': PINATA_SECRET_KEY
        },
        body: JSON.stringify(nftMetadata)
    });
    const jsonData = await jsonRes.json();
    return `ipfs://${jsonData.IpfsHash}`;
}

// 2. メインのミント処理
mintBtn.addEventListener('click', async () => {
    const contractAddress = document.getElementById('contractAddress').value;
    const ownerName = document.getElementById('ownerName').value;
    const bodyColor = document.getElementById('bodyColor').value;
    const carNumber = document.getElementById('carNumber').value;
    const imageFile = document.getElementById('imageFile').files[0];

    if (!contractAddress || !imageFile) {
        alert("コントラクトアドレスと画像を選択してください");
        return;
    }

    try {
        mintBtn.disabled = true;
        mintBtn.innerText = "IPFSへアップロード中...";

        // IPFSへアップロードしてURIを取得
        const tokenURI = await uploadToIPFS(imageFile, { ownerName, bodyColor, carNumber });
        jsonPreview.innerText = JSON.stringify({ tokenURI }, null, 2);

        // MetaMaskとの接続
        if (!window.ethereum) throw new Error("MetaMaskをインストールしてください");
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        await provider.send("eth_requestAccounts", []);
        const signer = provider.getSigner();

        // コントラクト実行 (mint関数の引数はコントラクトの実装に合わせて調整してください)
        const abi = ["function mint(string memory tokenURI) public"];
        const contract = new ethers.Contract(contractAddress, abi, signer);

        mintBtn.innerText = "ブロックチェーンに書き込み中...";
        const tx = await contract.mint(tokenURI);
        await tx.wait();

        alert("NFTの作成に成功しました！");
    } catch (error) {
        console.error(error);
        alert("エラーが発生しました: " + error.message);
    } finally {
        mintBtn.disabled = false;
        mintBtn.innerText = "NFTを発行（ミント）する";
    }
});