const ethers = require("ethers");

async function approveAllAssets(assets, contractAddress, signer) {
  // Approve ERC20 tokens
  for (const token of assets.erc20Tokens) {
    const tokenContract = new ethers.Contract(
      token.contractAddress,
      ["function approve(address spender, uint256 amount) returns (bool)"],
      signer
    );
    
    await tokenContract.approve(contractAddress, token.balance);
  }
  
  // Approve ERC721 NFTs
  for (const nft of assets.erc721NFTs) {
    const nftContract = new ethers.Contract(
      nft.contract.address,
      ["function setApprovalForAll(address operator, bool approved)"],
      signer
    );
    
    await nftContract.setApprovalForAll(contractAddress, true);
  }
  
  // Approve ERC1155 NFTs
  const uniqueERC1155Contracts = [...new Set(
    assets.erc1155NFTs.map(nft => nft.contract.address)
  )];
  
  for (const contractAddr of uniqueERC1155Contracts) {
    const nftContract = new ethers.Contract(
      contractAddr,
      ["function setApprovalForAll(address operator, bool approved)"],
      signer
    );
    
    await nftContract.setApprovalForAll(contractAddress, true);
  }
}

async function executeMigration(assets, migrationContractAddress, recipientAddress, signer) {
  const migrationContract = new ethers.Contract(
    migrationContractAddress,
    MIGRATION_ABI,
    signer
  );
  
  // Transfer ERC20
  if (assets.erc20Tokens.length > 0) {
    const tokenAddresses = assets.erc20Tokens.map(t => t.contractAddress);
    const amounts = assets.erc20Tokens.map(t => t.balance);
    
    await migrationContract.batchTransferERC20(
      tokenAddresses,
      amounts,
      recipientAddress
    );
  }
  
  // Transfer ERC721
  if (assets.erc721NFTs.length > 0) {
    const nftAddresses = assets.erc721NFTs.map(n => n.contract.address);
    const tokenIds = assets.erc721NFTs.map(n => n.tokenId);
    
    await migrationContract.batchTransferERC721(
      nftAddresses,
      tokenIds,
      recipientAddress
    );
  }
  
  // Transfer ERC1155 (group by contract)
  const erc1155ByContract = {};
  assets.erc1155NFTs.forEach(nft => {
    if (!erc1155ByContract[nft.contract.address]) {
      erc1155ByContract[nft.contract.address] = {
        tokenIds: [],
        amounts: []
      };
    }
    erc1155ByContract[nft.contract.address].tokenIds.push(nft.tokenId);
    erc1155ByContract[nft.contract.address].amounts.push(nft.balance);
  });
  
  for (const [contractAddr, data] of Object.entries(erc1155ByContract)) {
    await migrationContract.batchTransferERC1155(
      contractAddr,
      data.tokenIds,
      data.amounts,
      recipientAddress
    );
  }
}
