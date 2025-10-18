async function migrateEntireWallet(
  sourceWalletAddress,
  destinationWalletAddress,
  privateKey,
  migrationContractAddress
) {
  // 1. Setup provider dan signer
  const provider = new ethers.providers.JsonRpcProvider("YOUR_RPC_URL");
  const signer = new ethers.Wallet(privateKey, provider);
  
  // 2. Enumerate semua aset
  console.log("Scanning wallet assets...");
  const assets = await enumerateAllAssets(sourceWalletAddress);
  
  console.log(`Found:`);
  console.log(`- ${assets.erc20Tokens.length} ERC20 tokens`);
  console.log(`- ${assets.erc721NFTs.length} ERC721 NFTs`);
  console.log(`- ${assets.erc1155NFTs.length} ERC1155 NFTs`);
  
  // 3. Approve semua aset
  console.log("Approving all assets...");
  await approveAllAssets(assets, migrationContractAddress, signer);
  
  // 4. Execute migration
  console.log("Executing migration...");
  await executeMigration(
    assets,
    migrationContractAddress,
    destinationWalletAddress,
    signer
  );
  
  // 5. Transfer sisa ETH
  const balance = await provider.getBalance(sourceWalletAddress);
  const gasPrice = await provider.getGasPrice();
  const gasLimit = 21000;
  const gasCost = gasPrice.mul(gasLimit);
  const amountToSend = balance.sub(gasCost);
  
  if (amountToSend.gt(0)) {
    await signer.sendTransaction({
      to: destinationWalletAddress,
      value: amountToSend
    });
  }
  
  console.log("Migration complete!");
}
