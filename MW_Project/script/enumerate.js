const { Alchemy, Network } = require("alchemy-sdk");

const config = {
  apiKey: "YOUR_API_KEY",
  network: Network.ETH_MAINNET,
};

const alchemy = new Alchemy(config);

// Fungsi untuk mendapatkan semua NFTs
async function getAllNFTs(walletAddress) {
  const nfts = await alchemy.nft.getNftsForOwner(walletAddress);
  return nfts.ownedNfts;
}

// Fungsi untuk mendapatkan semua ERC20 tokens
async function getAllTokens(walletAddress) {
  const balances = await alchemy.core.getTokenBalances(walletAddress);
  
  const nonZeroBalances = balances.tokenBalances.filter((token) => {
    return token.tokenBalance !== "0";
  });
  
  return nonZeroBalances;
}

// Fungsi utama untuk enumerate semua aset
async function enumerateAllAssets(walletAddress) {
  const nfts = await getAllNFTs(walletAddress);
  const tokens = await getAllTokens(walletAddress);
  
  const erc721NFTs = nfts.filter(nft => nft.tokenType === "ERC721");
  const erc1155NFTs = nfts.filter(nft => nft.tokenType === "ERC1155");
  
  return {
    erc20Tokens: tokens,
    erc721NFTs: erc721NFTs,
    erc1155NFTs: erc1155NFTs
  };
}
