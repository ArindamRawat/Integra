import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import { useWeb3 } from '../context/Web3Context'
import { 
  KYCRegistryABI, 
  SimpleSBTABI, 
  ComplianceEngineABI, 
  PropertyRegistrarABI,
  PropertyNFTABI,
  AssetTokenABI,
  FractionalVaultABI,
  MarketplaceABI
} from '../components/ContractABIs'

export const useContracts = () => {
  const { provider, signer, CONTRACT_ADDRESSES } = useWeb3()
  const [contracts, setContracts] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (provider && signer) {
      const contractInstances = {
        kycRegistry: new ethers.Contract(CONTRACT_ADDRESSES.KYCRegistry, KYCRegistryABI, signer),
        sbt: new ethers.Contract(CONTRACT_ADDRESSES.SimpleSBT, SimpleSBTABI, signer),
        compliance: new ethers.Contract(CONTRACT_ADDRESSES.ComplianceEngine, ComplianceEngineABI, signer),
        propertyRegistrar: new ethers.Contract(CONTRACT_ADDRESSES.PropertyRegistrar, PropertyRegistrarABI, signer),
        propertyNFT: new ethers.Contract(CONTRACT_ADDRESSES.PropertyNFT, PropertyNFTABI, signer),
        assetToken: new ethers.Contract(CONTRACT_ADDRESSES.AssetToken, AssetTokenABI, signer),
        vault: new ethers.Contract(CONTRACT_ADDRESSES.FractionalVault, FractionalVaultABI, signer),
        marketplace: new ethers.Contract(CONTRACT_ADDRESSES.Marketplace, MarketplaceABI, signer)
      }
      setContracts(contractInstances)
      setLoading(false)
    }
  }, [provider, signer, CONTRACT_ADDRESSES])

  return { contracts, loading }
}
