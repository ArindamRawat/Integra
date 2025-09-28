// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./AssetToken.sol";
import "https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v4.9.3/contracts/access/Ownable.sol";

/*
Simple RevenueSplitter:
- receives ETH via depositFor(assetToken)
- distributes to current token holders by reading balances (on-demand)
Note: Enumerating all holders on-chain is expensive; for PoC we let owner call distribute to a list of recipients.
*/
contract RevenueSplitter is Ownable {
    AssetToken public asset;
    address public vault; // optional

    constructor(address assetAddr) {
        asset = AssetToken(assetAddr);
    }

    receive() external payable {}

    // owner triggers distribution to given recipients (PoC)
    function distribute(address[] calldata recipients, uint256[] calldata amounts) external onlyOwner {
        require(recipients.length == amounts.length, "len mismatch");
        for (uint i = 0; i < recipients.length; i++) {
            payable(recipients[i]).transfer(amounts[i]);
        }
    }

    function withdraw(uint256 amount, address to) external onlyOwner {
        payable(to).transfer(amount);
    }
}
