// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./PropertyNFT.sol";
import "./AssetToken.sol";
import "https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v4.9.3/contracts/access/Ownable.sol";

/*
 FractionalVault simple PoC:
 - owner initializes vault for a property NFT id and deploys AssetToken or receives its address
 - For simplicity here vault is owner and will mint tokens to owner/investors
*/

contract FractionalVault is Ownable {
    PropertyNFT public prop;
    AssetToken public assetToken;
    uint256 public assetId;
    bool public initialized;

    event Initialized(uint256 assetId, address assetToken);
    event LockedNFT(address owner, uint256 id);

    constructor(address propAddr) {
        prop = PropertyNFT(propAddr);
    }

    // initialize vault: lock NFT and supply token contract address (pre-deployed)
    function init(uint256 id, address tokenAddr) external onlyOwner {
        require(!initialized, "Vault: init");
        // transfer property NFT from owner to this vault
        require(prop.ownerOf(id) == msg.sender, "Vault: not owner of NFT");
        prop.transferFrom(msg.sender, address(this), id);
        assetToken = AssetToken(tokenAddr);
        assetId = id;
        initialized = true;
        emit Initialized(id, tokenAddr);
    }

    // vault mints tokens to a recipient (only vault owner)
    function mintShares(address to, uint256 amount) external onlyOwner {
        require(initialized, "Vault: not init");
        // vault must be owner of token contract (in PoC ensure token owner is this contract or owner)
        assetToken.mint(to, amount);
    }

    // helper to read balances, allow frontend to query
}
