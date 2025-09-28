// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./AssetToken.sol";
import "./PropertyNFT.sol";
import "https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v4.9.3/contracts/access/Ownable.sol";

/*
Simple OccupancyManager:
- maps property -> room rights minted as simple records (no ERC721 for brevity)
- checks holdings threshold before granting occupancy token (off-chain rights)
*/
contract OccupancyManager is Ownable {
    AssetToken public asset;
    PropertyNFT public prop;

    mapping(uint256 => mapping(address => uint256)) public roomsOwned; // propId -> address -> rooms

    constructor(address assetAddr, address propAddr) {
        asset = AssetToken(assetAddr);
        prop = PropertyNFT(propAddr);
    }

    // claim rooms by giving token holdings proof (owner calls to grant for demo)
    function grantRoom(uint256 propId, address who, uint256 rooms) external onlyOwner {
        roomsOwned[propId][who] += rooms;
    }

    function getRooms(uint256 propId, address who) external view returns (uint256) {
        return roomsOwned[propId][who];
    }
}
