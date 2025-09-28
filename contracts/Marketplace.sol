// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./AssetToken.sol";
import "https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v4.9.3/contracts/access/Ownable.sol";

contract Marketplace is Ownable {
    ICompliance public compliance;

    constructor(address complianceAddr) {
        compliance = ICompliance(complianceAddr);
    }

    // set compliance
    function setCompliance(address c) external onlyOwner { compliance = ICompliance(c); }

    // simple marketplace action: buyer pays seller off-chain, seller approves marketplace, buyer calls buy() to transfer tokens
    // buyer must have approved Marketplace to spend tokens
    function executeTrade(address tokenAddr, address seller, address buyer, uint256 amount) external {
        AssetToken token = AssetToken(tokenAddr);
        require(compliance.isAllowedTransfer(seller, buyer), "Market: compliance blocked");
        // market will call transferFrom (requires seller approval)
        bool ok = token.transferFrom(seller, buyer, amount);
        require(ok, "Market: transfer failed");
    }
}
