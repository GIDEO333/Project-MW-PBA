// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
}

interface IERC721 {
    function safeTransferFrom(address from, address to, uint256 tokenId) external;
}

interface IERC1155 {
    function safeBatchTransferFrom(
        address from,
        address to,
        uint256[] calldata ids,
        uint256[] calldata amounts,
        bytes calldata data
    ) external;
}

contract WalletMigration {
    
    event AssetsTransferred(address indexed from, address indexed to);
    
    // Transfer semua ERC20 tokens
    function batchTransferERC20(
        address[] calldata tokenAddresses,
        uint256[] calldata amounts,
        address recipient
    ) external {
        require(tokenAddresses.length == amounts.length, "Array length mismatch");
        
        for (uint i = 0; i < tokenAddresses.length; i++) {
            IERC20 token = IERC20(tokenAddresses[i]);
            require(
                token.transferFrom(msg.sender, recipient, amounts[i]),
                "Transfer failed"
            );
        }
    }
    
    // Transfer semua ERC721 NFTs
    function batchTransferERC721(
        address[] calldata nftContracts,
        uint256[] calldata tokenIds,
        address recipient
    ) external {
        require(nftContracts.length == tokenIds.length, "Array length mismatch");
        
        for (uint i = 0; i < nftContracts.length; i++) {
            IERC721 nft = IERC721(nftContracts[i]);
            nft.safeTransferFrom(msg.sender, recipient, tokenIds[i]);
        }
    }
    
    // Transfer semua ERC1155 NFTs
    function batchTransferERC1155(
        address nftContract,
        uint256[] calldata tokenIds,
        uint256[] calldata amounts,
        address recipient
    ) external {
        require(tokenIds.length == amounts.length, "Array length mismatch");
        
        IERC1155 nft = IERC1155(nftContract);
        nft.safeBatchTransferFrom(
            msg.sender,
            recipient,
            tokenIds,
            amounts,
            ""
        );
    }
    
    // Transfer ETH native
    function transferETH(address payable recipient) external payable {
        require(msg.value > 0, "No ETH to transfer");
        (bool success, ) = recipient.call{value: msg.value}("");
        require(success, "ETH transfer failed");
    }
}
