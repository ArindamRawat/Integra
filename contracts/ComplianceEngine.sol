// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v4.9.3/contracts/access/Ownable.sol";

interface IKYCRegistry {
    function getAttestations(address subject) external view returns (bytes32[] memory);
    function isAttestationValid(bytes32 attHash) external view returns (bool);
    function subjectHasValidClaim(address subject, bytes32 claimHash) external view returns (bool);
}

interface ISBT {
    function balanceOf(address owner) external view returns (uint256);
}

contract ComplianceEngine is Ownable {
    IKYCRegistry public kyc;
    ISBT public sbt;

    bool public demoMode = true;
    bool public requireSBT = true;

    constructor(address kycAddr, address sbtAddr) {
        kyc = IKYCRegistry(kycAddr);
        sbt = ISBT(sbtAddr);
    }

    function setDemoMode(bool v) external onlyOwner { demoMode = v; }
    function setRequireSBT(bool v) external onlyOwner { requireSBT = v; }
    function setKYC(address a) external onlyOwner { kyc = IKYCRegistry(a); }
    function setSBT(address a) external onlyOwner { sbt = ISBT(a); }

    function hasAnyValidAttestation(address who) public view returns (bool) {
        bytes32[] memory arr = kyc.getAttestations(who);
        for (uint i = 0; i < arr.length; i++) {
            if (kyc.isAttestationValid(arr[i])) return true;
        }
        return false;
    }

    function isAllowedTransfer(address from, address to) external view returns (bool) {
        if (demoMode) return true;
        // require both parties have attestation
        bool f = hasAnyValidAttestation(from);
        bool t = hasAnyValidAttestation(to);
        if (!f || !t) return false;
        if (requireSBT) {
            if (sbt.balanceOf(from) == 0 || sbt.balanceOf(to) == 0) return false;
        }
        return true;
    }

    function subjectHasClaim(address who, bytes32 claimHash) external view returns (bool) {
        if (demoMode) return true;
        return kyc.subjectHasValidClaim(who, claimHash);
    }

    // Age and nationality specific checks for property registration
    function hasAgeVerification(address who) public view returns (bool) {
        if (demoMode) return true;
        return kyc.subjectHasValidClaim(who, keccak256("age_verified_21plus"));
    }

    function hasNationalityVerification(address who) public view returns (bool) {
        if (demoMode) return true;
        return kyc.subjectHasValidClaim(who, keccak256("nationality_india"));
    }

    function canRegisterProperty(address who) external view returns (bool) {
        if (demoMode) return true;
        return hasAgeVerification(who) && hasNationalityVerification(who) && sbt.balanceOf(who) > 0;
    }
}
