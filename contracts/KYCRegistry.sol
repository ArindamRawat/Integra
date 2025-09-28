// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v4.9.3/contracts/access/Ownable.sol";

interface ISBT {
    function mintSBT(address to) external returns (uint256);
}

contract KYCRegistry is Ownable {
    event AttestationIssued(bytes32 indexed attHash, address indexed subject, address indexed attester, uint256 expiry, string metadata);
    event AttestationRevoked(bytes32 indexed attHash, address indexed attester);
    event SBTIssued(address indexed subject, uint256 tokenId);

    struct Attestation {
        bytes32 claimHash;
        address subject;
        address attester;
        uint256 issuedAt;
        uint256 expiry;
        string metadata; // optional note (no PII)
        bool revoked;
    }

    mapping(bytes32 => Attestation) public attestations;
    mapping(address => bytes32[]) private _subjectAtts;
    mapping(address => bool) public isAttester;
    
    ISBT public sbt;
    bool public autoSBTEnabled = true;

    constructor() Ownable() {}

    modifier onlyAttester() {
        require(isAttester[msg.sender], "KYC: not attester");
        _;
    }

    function setAttester(address acct, bool allowed) external onlyOwner {
        isAttester[acct] = allowed;
    }

    function setSBT(address sbtAddr) external onlyOwner {
        sbt = ISBT(sbtAddr);
    }

    function setAutoSBT(bool enabled) external onlyOwner {
        autoSBTEnabled = enabled;
    }

    // attHash should be unique (constructed off-chain)
    function issueAttestation(bytes32 attHash, address subject, bytes32 claimHash, uint256 expiry, string calldata metadata) external onlyAttester {
        require(attestations[attHash].issuedAt == 0, "KYC: exists");
        attestations[attHash] = Attestation({
            claimHash: claimHash,
            subject: subject,
            attester: msg.sender,
            issuedAt: block.timestamp,
            expiry: expiry,
            metadata: metadata,
            revoked: false
        });
        _subjectAtts[subject].push(attHash);
        emit AttestationIssued(attHash, subject, msg.sender, expiry, metadata);
        
        // Auto-mint SBT if KYC completion claim and auto-SBT is enabled
        if (autoSBTEnabled && claimHash == keccak256("kyc_complete") && address(sbt) != address(0)) {
            try sbt.mintSBT(subject) returns (uint256 tokenId) {
                emit SBTIssued(subject, tokenId);
            } catch {
                // SBT minting failed, but attestation was successful
            }
        }
    }

    function revokeAttestation(bytes32 attHash) external {
        Attestation storage a = attestations[attHash];
        require(a.issuedAt != 0, "KYC: notfound");
        require(msg.sender == a.attester || msg.sender == owner(), "KYC: not auth");
        a.revoked = true;
        emit AttestationRevoked(attHash, msg.sender);
    }

    function isAttestationValid(bytes32 attHash) public view returns (bool) {
        Attestation storage a = attestations[attHash];
        if (a.issuedAt == 0) return false;
        if (a.revoked) return false;
        if (a.expiry != 0 && block.timestamp > a.expiry) return false;
        return true;
    }

    function subjectHasValidClaim(address subject, bytes32 claimHash) external view returns (bool) {
        bytes32[] storage arr = _subjectAtts[subject];
        for (uint i = 0; i < arr.length; i++) {
            Attestation storage a = attestations[arr[i]];
            if (!a.revoked && (a.expiry == 0 || block.timestamp <= a.expiry) && a.claimHash == claimHash) {
                return true;
            }
        }
        return false;
    }

    function getAttestations(address subject) external view returns (bytes32[] memory) {
        return _subjectAtts[subject];
    }

    function getAttestation(bytes32 attHash) external view returns (bytes32 claimHash, address subject, address attester, uint256 issuedAt, uint256 expiry, string memory metadata, bool revoked) {
        Attestation storage a = attestations[attHash];
        return (a.claimHash, a.subject, a.attester, a.issuedAt, a.expiry, a.metadata, a.revoked);
    }
}
