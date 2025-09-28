// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v4.9.3/contracts/token/ERC721/ERC721.sol";
import "https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v4.9.3/contracts/access/Ownable.sol";

/*
 SimpleSBT: soulbound ERC721 (non-transferable)
 Only addresses with attester role (owner by default) can mint in PoC
 */
contract SimpleSBT is ERC721, Ownable {
    uint256 private _counter;
    mapping(address => uint256) public ownerToken;

    constructor() ERC721("IntegraSBT", "iSBT") {}

    function mintSBT(address to) external onlyOwner returns (uint256) {
        require(ownerToken[to] == 0, "SBT: already");
        _counter++;
        _safeMint(to, _counter);
        ownerToken[to] = _counter;
        return _counter;
    }

    // Prevent transfers by overriding _beforeTokenTransfer
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 tokenId,
        uint256 batchSize
    ) internal override {
        // Allow minting (from == address(0)) but prevent transfers
        require(from == address(0), "SBT: non-transferable");
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
    }

    // Optional: Override approval functions to prevent approvals
    function approve(address, uint256) public pure override {
        revert("SBT: no approve");
    }

    function setApprovalForAll(address, bool) public pure override {
        revert("SBT: no approvals");
    }
}