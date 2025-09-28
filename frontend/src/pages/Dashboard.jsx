import React, { useState, useEffect } from 'react'
import { useWeb3 } from '../context/Web3Context'
import { useKYC } from '../hooks/useKYC'
import { useProperties } from '../hooks/useProperties'
import { useContracts } from '../hooks/useContracts'
import { useKYCApplication } from '../hooks/useKYCApplication'
import KYCApplicationModal from '../components/KYCModal'
import { motion } from 'framer-motion'
import { 
  Shield, 
  Building, 
  Coins, 
  Users, 
  CheckCircle, 
  XCircle,
  Plus,
  Eye,
  TrendingUp,
  Settings,
  Loader2,
  AlertTriangle,
  User,
  Calendar,
  Globe,
  Clock
} from 'lucide-react'

const Dashboard = () => {
  const { account, isConnected, isMainWallet, connectWallet } = useWeb3()
  const { sbtBalance, isKYCVerified, hasAgeVerification, hasNationalityVerification, loading: kycLoading, canRegisterProperty, refreshKYCStatus } = useKYC()
  const { properties, loading: propertiesLoading, registerProperty, getUserProperties } = useProperties()
  const { contracts } = useContracts()
  const { kycRequests, loadKYCRequests, setupAdminAsAttester, approveKYCRequest, simpleApproveKYCRequest, rejectKYCRequest } = useKYCApplication()
  
  const [isAdminVerified, setIsAdminVerified] = useState(false)
  const [showKycModal, setShowKycModal] = useState(false)
  const [showPropertyModal, setShowPropertyModal] = useState(false)
  const [propertyForm, setPropertyForm] = useState({
    name: '',
    location: '',
    type: 'commercial',
    worth: ''
  })
  const [loading, setLoading] = useState(false)

  // Check if current wallet is admin and load KYC requests
  useEffect(() => {
    const correctAdminWallet = "0x8Cabd5Da2eFC1Cfb2ca4AdDc4A00f9Ca53A0f9f1"
    if (account && account.toLowerCase() === correctAdminWallet.toLowerCase()) {
      setIsAdminVerified(true)
      loadKYCRequests()
      setupAdminAsAttester()
    } else {
      setIsAdminVerified(false)
    }
  }, [account, loadKYCRequests, setupAdminAsAttester])

  // Handle KYC approval
  const handleKycApproval = async (requestId, userAddress) => {
    setLoading(true)
    try {
      await approveKYCRequest(requestId, userAddress)
      alert('KYC approved successfully!')
      loadKYCRequests() // Reload requests
    } catch (error) {
      console.error('Error approving KYC:', error)
      alert('Error approving KYC: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Handle KYC rejection
  const handleKycRejection = async (requestId) => {
    setLoading(true)
    try {
      await rejectKYCRequest(requestId)
      alert('KYC rejected')
      loadKYCRequests() // Reload requests
    } catch (error) {
      console.error('Error rejecting KYC:', error)
      alert('Error rejecting KYC: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Deploy new FractionalVault and update PropertyRegistrar
  const deployNewFractionalVault = async () => {
    try {
      alert(`⚠️ IMPORTANT: This will deploy a NEW FractionalVault contract.\n\nYou will need to:\n1. Deploy new FractionalVault\n2. Update PropertyRegistrar to use new vault\n3. Transfer ownership of new vault to PropertyRegistrar\n\nThis is complex and requires contract deployment. Consider this option carefully.`)
      
      // For now, just show the steps
      const steps = `
STEPS TO FIX FRACTIONALVAULT OWNERSHIP:

1. DEPLOY NEW FRACTIONALVAULT:
   - Go to Remix IDE
   - Deploy FractionalVault contract with PropertyNFT address: ${contracts.propertyNFT.address}
   - Note the new contract address

2. UPDATE PROPERTYREGISTRAR:
   - You'll need to modify PropertyRegistrar contract
   - Or deploy a new PropertyRegistrar with new vault address

3. ALTERNATIVE - SIMPLE FIX:
   - Deploy new FractionalVault
   - Deploy new PropertyRegistrar pointing to new vault
   - Update frontend to use new PropertyRegistrar address

Current FractionalVault: ${contracts.vault.address}
Current PropertyRegistrar: ${contracts.propertyRegistrar.address}
      `
      
      console.log(steps)
      alert(steps)
      
    } catch (error) {
      console.error('Error in deploy guidance:', error)
      alert('Error: ' + error.message)
    }
  }

  // Transfer ownership of a contract to PropertyRegistrar
  const transferContractOwnership = async (contractName, contractInstance) => {
    if (!contractInstance) {
      alert(`${contractName} contract not found`)
      return
    }

    try {
      const propertyRegistrarAddress = contracts.propertyRegistrar.address
      const currentOwner = await contractInstance.owner()
      
      if (currentOwner.toLowerCase() !== account.toLowerCase()) {
        alert(`You are not the owner of ${contractName}. Current owner: ${currentOwner}`)
        return
      }

      const tx = await contractInstance.transferOwnership(propertyRegistrarAddress)
      await tx.wait()
      
      alert(`✅ Successfully transferred ${contractName} ownership to PropertyRegistrar!`)
      
      // Check ownership again
      checkContractOwnership()
    } catch (error) {
      console.error(`Error transferring ${contractName} ownership:`, error)
      alert(`Error transferring ${contractName} ownership: ${error.message}`)
    }
  }

  // Debug function to check contract status
  const debugContracts = async () => {
    if (!contracts.propertyRegistrar) {
      alert('Contracts not loaded yet')
      return
    }

    try {
      const results = []
      
      // Check each contract
      const contractChecks = [
        { name: 'PropertyRegistrar', contract: contracts.propertyRegistrar },
        { name: 'PropertyNFT', contract: contracts.propertyNFT },
        { name: 'AssetToken', contract: contracts.assetToken },
        { name: 'FractionalVault', contract: contracts.vault },
        { name: 'ComplianceEngine', contract: contracts.compliance },
        { name: 'KYCRegistry', contract: contracts.kycRegistry },
        { name: 'SimpleSBT', contract: contracts.sbt }
      ]

      for (const { name, contract } of contractChecks) {
        try {
          const code = await contract.provider.getCode(contract.address)
          const isDeployed = code !== '0x'
          results.push(`${name}: ${isDeployed ? '✅ Deployed' : '❌ Not Deployed'} (${contract.address})`)
        } catch (error) {
          results.push(`${name}: ❌ Error checking (${contract.address})`)
        }
      }

      alert('Contract Status:\n\n' + results.join('\n'))
    } catch (error) {
      console.error('Debug error:', error)
      alert('Error checking contracts: ' + error.message)
    }
  }

  // Check contract ownership and provide setup instructions
  const checkContractOwnership = async () => {
    if (!contracts.propertyRegistrar || !contracts.propertyNFT) return

    try {
      const propertyNFTOwner = await contracts.propertyNFT.owner()
      const propertyRegistrarAddress = contracts.propertyRegistrar.address
      const vaultOwner = await contracts.vault.owner()
      const assetTokenOwner = await contracts.assetToken.owner()
      const currentAccount = account

      console.log('=== CONTRACT OWNERSHIP STATUS ===')
      console.log(`Current Account: ${currentAccount}`)
      console.log(`PropertyNFT Owner: ${propertyNFTOwner}`)
      console.log(`PropertyRegistrar Address: ${propertyRegistrarAddress}`)
      console.log(`FractionalVault Owner: ${vaultOwner}`)
      console.log(`AssetToken Owner: ${assetTokenOwner}`)
      console.log('================================')

      const issues = []
      const solutions = []
      
      if (propertyNFTOwner.toLowerCase() !== propertyRegistrarAddress.toLowerCase()) {
        issues.push(`PropertyNFT owner (${propertyNFTOwner}) ≠ PropertyRegistrar (${propertyRegistrarAddress})`)
        if (propertyNFTOwner.toLowerCase() === currentAccount.toLowerCase()) {
          solutions.push(`✅ You can fix PropertyNFT: Call PropertyNFT.transferOwnership(${propertyRegistrarAddress})`)
        } else {
          solutions.push(`❌ PropertyNFT owner is ${propertyNFTOwner} - you need to contact them to transfer ownership`)
        }
      }
      
      if (vaultOwner.toLowerCase() !== propertyRegistrarAddress.toLowerCase()) {
        issues.push(`FractionalVault owner (${vaultOwner}) ≠ PropertyRegistrar (${propertyRegistrarAddress})`)
        if (vaultOwner.toLowerCase() === currentAccount.toLowerCase()) {
          solutions.push(`✅ You can fix FractionalVault: Call FractionalVault.transferOwnership(${propertyRegistrarAddress})`)
        } else {
          // Check if it's a contract address (has code)
          const vaultOwnerCode = await provider.getCode(vaultOwner)
          if (vaultOwnerCode !== '0x') {
            solutions.push(`❌ FractionalVault owner is a contract (${vaultOwner}) - this contract needs to transfer ownership`)
            solutions.push(`💡 If you deployed this contract on Remix and lost access, you have these options:`)
            solutions.push(`   1. Deploy a new FractionalVault contract`)
            solutions.push(`   2. Update PropertyRegistrar to use the new vault address`)
            solutions.push(`   3. Or modify the existing contract if you have admin access`)
          } else {
            solutions.push(`❌ FractionalVault owner is ${vaultOwner} - you need to contact them to transfer ownership`)
          }
        }
      }
      
      if (assetTokenOwner.toLowerCase() !== propertyRegistrarAddress.toLowerCase()) {
        issues.push(`AssetToken owner (${assetTokenOwner}) ≠ PropertyRegistrar (${propertyRegistrarAddress})`)
        if (assetTokenOwner.toLowerCase() === currentAccount.toLowerCase()) {
          solutions.push(`✅ You can fix AssetToken: Call AssetToken.transferOwnership(${propertyRegistrarAddress})`)
        } else {
          solutions.push(`❌ AssetToken owner is ${assetTokenOwner} - you need to contact them to transfer ownership`)
        }
      }

      if (issues.length > 0) {
        const message = `Ownership Issues Found:\n\n${issues.join('\n')}\n\nSolutions:\n${solutions.join('\n')}\n\nContract Addresses:\n- PropertyNFT: ${contracts.propertyNFT.address}\n- FractionalVault: ${contracts.vault.address}\n- AssetToken: ${contracts.assetToken.address}\n- PropertyRegistrar: ${propertyRegistrarAddress}`
        alert(message)
      } else {
        alert('All contracts have correct ownership! Property registration should work.')
      }
    } catch (error) {
      console.error('Error checking ownership:', error)
      alert('Error checking ownership: ' + error.message)
    }
  }

  const handlePropertyRegistration = async (e) => {
    e.preventDefault()
    if (!propertyForm.name || !propertyForm.location || !propertyForm.worth) {
      alert('Please fill in all fields')
      return
    }

    // Check KYC status before registration
    if (!isKYCVerified && !isMainWallet) {
      alert('You must complete KYC verification before registering properties')
      return
    }

    // Validate property type
    const validTypes = ['commercial', 'house', 'farm']
    if (!validTypes.includes(propertyForm.type)) {
      alert('Invalid property type. Must be: commercial, house, or farm')
      return
    }

    // Validate worth is a positive number
    const worth = parseFloat(propertyForm.worth)
    if (isNaN(worth) || worth <= 0) {
      alert('Please enter a valid positive number for property worth')
      return
    }

    setLoading(true)
    try {
      const property = await registerProperty(
        propertyForm.name,
        propertyForm.location,
        propertyForm.type,
        worth
      )
      
      if (property) {
        alert(`Property "${property.name}" registered successfully! Token ID: ${property.tokenId}`)
        setPropertyForm({ name: '', location: '', type: 'commercial', worth: '' })
        setShowPropertyModal(false)
      }
    } catch (error) {
      console.error('Error registering property:', error)
      alert('Error registering property: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-16 h-16 text-primary-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-secondary-900 mb-4">
            Connect Your Wallet
          </h2>
          <p className="text-secondary-600 mb-6">
            Connect your wallet to access the RWA platform
          </p>
          <button onClick={connectWallet} className="btn-primary">
            Connect Wallet
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-secondary-900 mb-2">
            RWA Tokenization Platform
          </h1>
          <p className="text-secondary-600">
            Manage your properties and tokens
          </p>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            {/* KYC Status Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-secondary-900">KYC Status</h2>
                {kycLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : isKYCVerified ? (
                  <div className="flex items-center space-x-2 text-green-600">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-medium">Verified</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2 text-red-600">
                    <XCircle className="w-5 h-5" />
                    <span className="font-medium">Not Verified</span>
                  </div>
                )}
              </div>
              
              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-secondary-600">SBT Balance</span>
                  <span className={`text-sm font-medium ${sbtBalance > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {sbtBalance > 0 ? '✓ Owned' : '✗ Not Owned'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-secondary-600">Age Verification (21+)</span>
                  <span className={`text-sm font-medium ${hasAgeVerification ? 'text-green-600' : 'text-red-600'}`}>
                    {hasAgeVerification ? '✓ Verified' : '✗ Not Verified'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-secondary-600">Nationality (India)</span>
                  <span className={`text-sm font-medium ${hasNationalityVerification ? 'text-green-600' : 'text-red-600'}`}>
                    {hasNationalityVerification ? '✓ Verified' : '✗ Not Verified'}
                  </span>
                </div>
              </div>
              
              {!isKYCVerified && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <p className="text-sm text-yellow-800 mb-3">
                        You need to complete KYC verification to register properties and trade tokens.
                      </p>
                      <button 
                        onClick={() => setShowKycModal(true)}
                        className="btn-primary text-sm"
                      >
                        Apply for KYC
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>

            {/* KYC Requests Management - Only for Admin */}
            {isAdminVerified && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="card"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-secondary-900">KYC Requests</h2>
                  <button 
                    onClick={loadKYCRequests}
                    className="btn-secondary text-sm"
                  >
                    Refresh
                  </button>
                </div>
                
                <div className="space-y-4">
                  {loading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin" />
                    </div>
                  ) : kycRequests.length === 0 ? (
                    <div className="text-center py-8 text-secondary-600">
                      <Shield className="w-12 h-12 mx-auto mb-4 text-secondary-400" />
                      <p>No KYC requests found</p>
                    </div>
                  ) : (
                    kycRequests.map((request) => (
                      <div key={request.id} className="border border-secondary-200 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-3">
                              <div className="flex items-center space-x-2">
                                <User className="w-4 h-4 text-secondary-500" />
                                <span className="font-medium text-secondary-900">{request.name}</span>
                              </div>
                              <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${
                                request.status === 'pending' ? 'text-yellow-600 bg-yellow-50' :
                                request.status === 'approved' ? 'text-green-600 bg-green-50' :
                                'text-red-600 bg-red-50'
                              }`}>
                                <Clock className="w-3 h-3" />
                                <span className="capitalize">{request.status}</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                              <div className="flex items-center space-x-2">
                                <Calendar className="w-4 h-4 text-secondary-500" />
                                <span className="text-sm text-secondary-600">Age: {request.age}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Globe className="w-4 h-4 text-secondary-500" />
                                <span className="text-sm text-secondary-600">{request.nationality}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Clock className="w-4 h-4 text-secondary-500" />
                                <span className="text-sm text-secondary-600">
                                  {new Date(request.submittedAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>

                            <div className="bg-secondary-50 rounded-lg p-3 mb-4">
                              <p className="text-xs text-secondary-500 mb-1">Wallet Address</p>
                              <p className="font-mono text-sm text-secondary-700">{request.address}</p>
                            </div>

                            {request.status === 'pending' && (
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleKycRejection(request.id)}
                                  className="btn-secondary text-sm flex items-center space-x-1"
                                  disabled={loading}
                                >
                                  <XCircle className="w-4 h-4" />
                                  <span>Reject</span>
                                </button>
                                <button
                                  onClick={() => handleKycApproval(request.id, request.address)}
                                  className="btn-primary text-sm flex items-center space-x-1"
                                  disabled={loading}
                                >
                                  <CheckCircle className="w-4 h-4" />
                                  <span>Approve</span>
                                </button>
                              </div>
                            )}

                            {request.status === 'approved' && request.approvedAt && (
                              <div className="text-sm text-green-600">
                                Approved on {new Date(request.approvedAt).toLocaleDateString()}
                              </div>
                            )}

                            {request.status === 'rejected' && request.rejectedAt && (
                              <div className="text-sm text-red-600">
                                Rejected on {new Date(request.rejectedAt).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {/* Properties Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card"
            >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-secondary-900">Properties</h2>
                  {isKYCVerified && (
                    <button 
                      onClick={() => setShowPropertyModal(true)}
                      className="btn-primary flex items-center space-x-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Register Property</span>
                    </button>
                  )}
                </div>
              
              <div className="space-y-4">
                {propertiesLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : properties.length === 0 ? (
                  <div className="text-center py-8 text-secondary-600">
                    <Building className="w-12 h-12 mx-auto mb-4 text-secondary-400" />
                    <p>No properties registered yet</p>
                  </div>
                ) : (
                  properties.map((property) => (
                    <div key={property.id} className="border border-secondary-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-secondary-900">{property.name}</h3>
                          <p className="text-sm text-secondary-600">{property.location} • {property.type}</p>
                          <p className="text-sm text-secondary-600">Worth: ${property.worth.toLocaleString()}</p>
                          <p className="text-xs text-secondary-500">Token ID: {property.tokenId}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-secondary-600">Owner</p>
                          <p className="font-semibold text-primary-600 text-xs">
                            {property.owner === account ? 'You' : `${property.owner.slice(0, 6)}...${property.owner.slice(-4)}`}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              </motion.div>
            )}

          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Stats Cards */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="card"
            >
              <h3 className="font-semibold text-secondary-900 mb-4">Platform Stats</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-secondary-600">Total Properties</span>
                  <span className="font-semibold">{properties.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-secondary-600">Total Value</span>
                  <span className="font-semibold">$8M</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-secondary-600">Active Users</span>
                  <span className="font-semibold">1,234</span>
                </div>
              </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="card"
            >
              <h3 className="font-semibold text-secondary-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                {isKYCVerified ? (
                  <button 
                    onClick={() => setShowPropertyModal(true)}
                    className="w-full btn-secondary text-left flex items-center space-x-2"
                  >
                    <Building className="w-4 h-4" />
                    <span>Register Property</span>
                  </button>
                ) : (
                  <>
                    <button 
                      onClick={refreshKYCStatus}
                      className="w-full btn-secondary text-left flex items-center space-x-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Refresh KYC Status</span>
                    </button>
                    <button 
                      onClick={() => setShowKycModal(true)}
                      className="w-full btn-secondary text-left flex items-center space-x-2"
                    >
                      <Shield className="w-4 h-4" />
                      <span>Complete KYC</span>
                    </button>
                  </>
                )}
                <button className="w-full btn-secondary text-left flex items-center space-x-2">
                  <Coins className="w-4 h-4" />
                  <span>Trade Tokens</span>
                </button>
                {isAdminVerified && (
                  <>
                    <button 
                      onClick={loadKYCRequests}
                      className="w-full btn-secondary text-left flex items-center space-x-2"
                    >
                      <Users className="w-4 h-4" />
                      <span>Refresh KYC Requests</span>
                    </button>
            <button 
              onClick={debugContracts}
              className="w-full btn-secondary text-left flex items-center space-x-2"
            >
              <Settings className="w-4 h-4" />
              <span>Debug Contracts</span>
            </button>
            <button 
              onClick={checkContractOwnership}
              className="w-full btn-secondary text-left flex items-center space-x-2"
            >
                      <Settings className="w-4 h-4" />
                      <span>Check Contract Ownership</span>
                    </button>
                    <button 
                      onClick={() => transferContractOwnership('PropertyNFT', contracts.propertyNFT)}
                      className="w-full btn-secondary text-left flex items-center space-x-2"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Transfer PropertyNFT Ownership</span>
                    </button>
                    <button 
                      onClick={() => transferContractOwnership('FractionalVault', contracts.vault)}
                      className="w-full btn-secondary text-left flex items-center space-x-2"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Transfer FractionalVault Ownership</span>
                    </button>
                    <button 
                      onClick={() => transferContractOwnership('AssetToken', contracts.assetToken)}
                      className="w-full btn-secondary text-left flex items-center space-x-2"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Transfer AssetToken Ownership</span>
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* KYC Application Modal */}
      <KYCApplicationModal 
        isOpen={showKycModal} 
        onClose={() => setShowKycModal(false)} 
      />

      {/* Property Registration Modal */}
      {showPropertyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Register Property</h3>
            
            {!isKYCVerified && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <div className="flex items-start space-x-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                  <div>
                    <p className="text-sm text-yellow-800 font-medium mb-1">
                      KYC Required
                    </p>
                    <p className="text-sm text-yellow-700">
                      You must complete KYC verification before registering properties.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handlePropertyRegistration} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Property Name
                </label>
                <input 
                  type="text" 
                  className="w-full border border-secondary-300 rounded-lg px-3 py-2"
                  placeholder="Enter property name"
                  value={propertyForm.name}
                  onChange={(e) => setPropertyForm({...propertyForm, name: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Location
                </label>
                <input 
                  type="text" 
                  className="w-full border border-secondary-300 rounded-lg px-3 py-2"
                  placeholder="Enter location"
                  value={propertyForm.location}
                  onChange={(e) => setPropertyForm({...propertyForm, location: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Property Type
                </label>
                <select 
                  className="w-full border border-secondary-300 rounded-lg px-3 py-2"
                  value={propertyForm.type}
                  onChange={(e) => setPropertyForm({...propertyForm, type: e.target.value})}
                >
                  <option value="commercial">Commercial</option>
                  <option value="house">House</option>
                  <option value="farm">Farm</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Worth (USD)
                </label>
                <input 
                  type="number" 
                  className="w-full border border-secondary-300 rounded-lg px-3 py-2"
                  placeholder="Enter property value"
                  value={propertyForm.worth}
                  onChange={(e) => setPropertyForm({...propertyForm, worth: e.target.value})}
                  required
                />
              </div>
              <div className="flex space-x-3">
                <button 
                  type="button"
                  onClick={() => setShowPropertyModal(false)}
                  className="btn-secondary flex-1"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn-primary flex-1 flex items-center justify-center"
                  disabled={loading}
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Register'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
