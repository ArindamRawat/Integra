// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./PropertyNFT.sol";
import "./FractionalVault.sol";
import "./AssetToken.sol";
import "./ComplianceEngine.sol";
import "https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v4.9.3/contracts/access/Ownable.sol";

/*
PropertyRegistrar: Integrated property registration with KYC verification
- Checks age >21 and Indian nationality via ComplianceEngine
- Mints PropertyNFT for verified users
- Auto-transfers NFT to FractionalVault
- Mints ERC20 tokens to property owner
*/
contract PropertyRegistrar is Ownable {
    PropertyNFT public propertyNFT;
    FractionalVault public vault;
    ComplianceEngine public compliance;
    AssetToken public assetToken;
    
    struct PropertyDetails {
        string name;
        string location;
        string propertyType; // "commercial", "house", "farm"
        uint256 worth;
        uint256 tokenId;
        address owner;
    }
    
    mapping(uint256 => PropertyDetails) public properties;
    uint256 public propertyCounter;
    
    event PropertyRegistered(
        uint256 indexed propertyId,
        address indexed owner,
        string name,
        string location,
        string propertyType,
        uint256 worth,
        uint256 tokenId
    );
    
    constructor(
        address propertyNFTAddr,
        address vaultAddr,
        address complianceAddr,
        address assetTokenAddr
    ) {
        propertyNFT = PropertyNFT(propertyNFTAddr);
        vault = FractionalVault(vaultAddr);
        compliance = ComplianceEngine(complianceAddr);
        assetToken = AssetToken(assetTokenAddr);
    }
    
    function registerProperty(
        string calldata name,
        string calldata location,
        string calldata propertyType,
        uint256 worth
    ) external returns (uint256) {
        // Verify KYC requirements: age >21, Indian nationality, and SBT ownership
        require(compliance.canRegisterProperty(msg.sender), "PropertyRegistrar: KYC verification required");
        
        // Validate property type
        require(
            keccak256(bytes(propertyType)) == keccak256("commercial") ||
            keccak256(bytes(propertyType)) == keccak256("house") ||
            keccak256(bytes(propertyType)) == keccak256("farm"),
            "PropertyRegistrar: invalid property type"
        );
        
        // Create metadata string
        string memory metadata = string(abi.encodePacked(
            '{"name":"', name, '","location":"', location, '","type":"', propertyType, '","worth":', _toString(worth), '}'
        ));
        
        // Mint PropertyNFT to user
        uint256 tokenId = propertyNFT.mintProperty(msg.sender, metadata);
        
        // Transfer NFT from user to vault
        propertyNFT.transferFrom(msg.sender, address(vault), tokenId);
        
        // Initialize vault with the NFT and AssetToken
        vault.init(tokenId, address(assetToken));
        
        // Mint ERC-20 tokens to property owner (representing full ownership)
        // Assuming 1 token = 1 wei of property value
        vault.mintShares(msg.sender, worth * 1e18);
        
        // Store property details
        propertyCounter++;
        properties[propertyCounter] = PropertyDetails({
            name: name,
            location: location,
            propertyType: propertyType,
            worth: worth,
            tokenId: tokenId,
            owner: msg.sender
        });
        
        emit PropertyRegistered(
            propertyCounter,
            msg.sender,
            name,
            location,
            propertyType,
            worth,
            tokenId
        );
        
        return propertyCounter;
    }
    
    // Helper function to convert uint256 to string
    function _toString(uint256 value) internal pure returns (string memory) {
        if (value == 0) {
            return "0";
        }
        uint256 temp = value;
        uint256 digits;
        while (temp != 0) {
            digits++;
            temp /= 10;
        }
        bytes memory buffer = new bytes(digits);
        while (value != 0) {
            digits -= 1;
            buffer[digits] = bytes1(uint8(48 + uint256(value % 10)));
            value /= 10;
        }
        return string(buffer);
    }
    
    function getProperty(uint256 propertyId) external view returns (
        string memory name,
        string memory location,
        string memory propertyType,
        uint256 worth,
        uint256 tokenId,
        address owner
    ) {
        PropertyDetails storage prop = properties[propertyId];
        return (prop.name, prop.location, prop.propertyType, prop.worth, prop.tokenId, prop.owner);
    }
    
    function getPropertyCount() external view returns (uint256) {
        return propertyCounter;
    }
}
