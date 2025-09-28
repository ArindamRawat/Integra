import React, { createContext, useContext, useState, useEffect } from 'react'
import { ethers } from 'ethers'

const Web3Context = createContext()

export const useWeb3 = () => {
  const context = useContext(Web3Context)
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider')
  }
  return context
}

export const Web3Provider = ({ children }) => {
  const [account, setAccount] = useState(null)
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isMainWallet, setIsMainWallet] = useState(false)
  const [contracts, setContracts] = useState({})

  const MAIN_WALLET = "0x8Cabd5Da2eFC1Cfb2ca4AdDc4A00f9Ca53A0f9f1"

  // Contract addresses from deployed contracts
  const CONTRACT_ADDRESSES = {
    KYCRegistry: "0x781064f1f7Db995A09ca7dCbe96Ff0F139107efa",
    SimpleSBT: "0xE501Dff34375994cCC28Bf6f8C48fabD7E6EB939",
    ComplianceEngine: "0xD02fEFe3776f0E9DE7BA80E65ba75868E2215398",
    PropertyNFT: "0xb9CA1044C2b06f00f2827204e2D7CB44C3DB4401",
    AssetToken: "0xA52bddDB5554D95F1c18daf6e32737bb1433b648",
    FractionalVault: "0xE43F6CBfBd50052074364A9B5E08c86C321B6645",
    Marketplace: "0x31c39A3e6F1EC293Ab1503f672E9f76D7d15346F",
    PropertyRegistrar: "0x02898AB1a67dB204475078ed2D84a45EfA7A7B5A"
  }

  const connectWallet = async () => {
    try {
      if (window.ethereum) {
        const provider = new ethers.providers.Web3Provider(window.ethereum)
        const accounts = await provider.send("eth_requestAccounts", [])
        const signer = provider.getSigner()
        
        setProvider(provider)
        setSigner(signer)
        setAccount(accounts[0])
        setIsConnected(true)
        setIsMainWallet(accounts[0].toLowerCase() === MAIN_WALLET.toLowerCase())
        
        // Initialize contracts
        await initializeContracts(provider, signer)
      } else {
        alert("Please install MetaMask!")
      }
    } catch (error) {
      console.error("Error connecting wallet:", error)
    }
  }

  const initializeContracts = async (provider, signer) => {
    try {
      // Import contract ABIs
      const { 
        KYCRegistryABI, 
        SimpleSBTABI, 
        ComplianceEngineABI, 
        PropertyRegistrarABI,
        PropertyNFTABI,
        AssetTokenABI,
        FractionalVaultABI,
        MarketplaceABI
      } = await import('../components/ContractABIs')
      
      const contracts = {
        kycRegistry: new ethers.Contract(CONTRACT_ADDRESSES.KYCRegistry, KYCRegistryABI, signer),
        sbt: new ethers.Contract(CONTRACT_ADDRESSES.SimpleSBT, SimpleSBTABI, signer),
        compliance: new ethers.Contract(CONTRACT_ADDRESSES.ComplianceEngine, ComplianceEngineABI, signer),
        propertyRegistrar: new ethers.Contract(CONTRACT_ADDRESSES.PropertyRegistrar, PropertyRegistrarABI, signer),
        propertyNFT: new ethers.Contract(CONTRACT_ADDRESSES.PropertyNFT, PropertyNFTABI, signer),
        assetToken: new ethers.Contract(CONTRACT_ADDRESSES.AssetToken, AssetTokenABI, signer),
        vault: new ethers.Contract(CONTRACT_ADDRESSES.FractionalVault, FractionalVaultABI, signer),
        marketplace: new ethers.Contract(CONTRACT_ADDRESSES.Marketplace, MarketplaceABI, signer)
      }
      setContracts(contracts)
    } catch (error) {
      console.error("Error initializing contracts:", error)
    }
  }

  const disconnectWallet = () => {
    setAccount(null)
    setProvider(null)
    setSigner(null)
    setIsConnected(false)
    setIsMainWallet(false)
    setContracts({})
  }

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
          disconnectWallet()
        } else {
          setAccount(accounts[0])
          setIsMainWallet(accounts[0].toLowerCase() === MAIN_WALLET.toLowerCase())
        }
      })
    }
  }, [])

  const value = {
    account,
    provider,
    signer,
    isConnected,
    isMainWallet,
    contracts,
    connectWallet,
    disconnectWallet,
    CONTRACT_ADDRESSES
  }

  return (
    <Web3Context.Provider value={value}>
      {children}
    </Web3Context.Provider>
  )
}
