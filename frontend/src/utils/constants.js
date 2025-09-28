// Contract addresses
export const CONTRACT_ADDRESSES = {
  KYCRegistry:       "0xba33cC8B865a08629E960CaD824553109411FaC7",
  SimpleSBT:         "0xE501Dff34375994cCC28Bf6f8C48fabD7E6EB939",
  ComplianceEngine:  "0xc6E1B9127CCb618a390D1BD812a0AcABF7278Ac4",
  PropertyNFT:       "0x89263D0D70cF93A38dE8A944656F8C0e2F0fec0e",
  AssetToken:        "0xD02fEFe3776f0E9DE7BA80E65ba75868E2215398",
  FractionalVault:   "0xA52bddDB5554D95F1c18daf6e32737bb1433b648",
  Marketplace:       "0xA1C532478643c246cbdFa61747711f15E29cDe7A",
  OccupancyManager:  "0xA5Bf0d8275D64F253105920866486491DC15aE33",
  RevenueSplitter:   "0x719ADB0b3Bbf59Df7C0Ec58Ab026c93E1034C6dc",
  PropertyRegistrar: "0xA843452b2228C1a24b54754bABAf98d3c2688A4c"
}

// Main wallet address
export const MAIN_WALLET = "0x8Cabd5Da2eFC1Cfb2ca4AdDc4A00f9Ca53A0f9f1"

// Property types
export const PROPERTY_TYPES = [
  { value: 'commercial', label: 'Commercial', icon: '🏢' },
  { value: 'house', label: 'House', icon: '🏠' },
  { value: 'farm', label: 'Farm', icon: '🚜' }
]

// Network configuration
export const NETWORK_CONFIG = {
  chainId: 31337, // Local network
  chainName: 'Localhost',
  rpcUrls: ['http://localhost:8545'],
  blockExplorerUrls: ['http://localhost:8545']
}

// App configuration
export const APP_CONFIG = {
  name: 'IntegraRWA',
  description: 'Real World Assets Tokenization Platform',
  version: '1.0.0',
  supportEmail: 'support@integrarwa.com'
}
