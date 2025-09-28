// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v4.9.3/contracts/token/ERC721/ERC721.sol";
import "https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v4.9.3/contracts/access/Ownable.sol";

contract PropertyNFT is ERC721, Ownable {
    uint256 private _idCounter;
    mapping(uint256 => string) public metadata; // simple on-chain metadata string for demo

    constructor() ERC721("PropertyNFT", "PROP") {}

    function mintProperty(address to, string calldata meta) external onlyOwner returns (uint256) {
        _idCounter++;
        uint256 id = _idCounter;
        _mint(to, id);
        metadata[id] = meta;
        return id;
    }

    function updateMeta(uint256 id, string calldata meta) external onlyOwner {
        require(_exists(id), "PROP: no");
        metadata[id] = meta;
    }
}
