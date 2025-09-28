// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v4.9.3/contracts/token/ERC20/ERC20.sol";
import "https://github.com/OpenZeppelin/openzeppelin-contracts/blob/v4.9.3/contracts/access/Ownable.sol";

interface ICompliance {
    function isAllowedTransfer(address from, address to) external view returns (bool);
}

contract AssetToken is ERC20, Ownable {
    ICompliance public compliance;

    constructor(string memory name_, string memory symbol_, address complianceAddr) ERC20(name_, symbol_) {
        compliance = ICompliance(complianceAddr);
    }

    function setCompliance(address c) external onlyOwner {
        compliance = ICompliance(c);
    }

    // only owner (vault) can mint in PoC
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }

    // check compliance before transfer
    function _beforeTokenTransfer(address from, address to, uint256 amount) internal virtual override {
        super._beforeTokenTransfer(from, to, amount);
        // allow mint/burn operations (from == 0 or to == 0)
        if (from == address(0) || to == address(0)) return;
        require(compliance.isAllowedTransfer(from, to), "AssetToken: transfer blocked by compliance");
    }
}
