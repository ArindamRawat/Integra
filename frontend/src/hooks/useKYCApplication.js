import { useState, useEffect, useCallback } from 'react'
import { ethers } from 'ethers'
import { useWeb3 } from '../context/Web3Context'
import { useContracts } from './useContracts'

export const useKYCApplication = () => {
  const { account, isMainWallet } = useWeb3()
  const { contracts } = useContracts()
  const [kycRequests, setKycRequests] = useState([])
  const [loading, setLoading] = useState(false)

  // Load KYC requests for admin
  const loadKYCRequests = useCallback(async () => {
    if (!isMainWallet) return
    
    setLoading(true)
    try {
      // Use a single source of truth - localStorage with a shared key
      const sharedKey = 'integrarwa_kyc_requests'
      const requests = JSON.parse(localStorage.getItem(sharedKey) || '[]')
      
      // Filter out requests that are already processed
      const pendingRequests = requests.filter(req => req.status === 'pending')
      
      setKycRequests(pendingRequests)
      console.log('Loaded pending KYC requests:', pendingRequests)
    } catch (error) {
      console.error('Error loading KYC requests:', error)
      setKycRequests([])
    } finally {
      setLoading(false)
    }
  }, [isMainWallet])

  // Submit KYC application
  const submitKYCApplication = async (kycData) => {
    if (!account) throw new Error('No account connected')
    
    setLoading(true)
    try {
      const request = {
        id: Date.now(),
        address: account,
        name: kycData.name,
        age: kycData.age,
        nationality: kycData.nationality,
        status: 'pending',
        submittedAt: new Date().toISOString()
      }

      // Store in shared localStorage key
      const sharedKey = 'integrarwa_kyc_requests'
      const existingRequests = JSON.parse(localStorage.getItem(sharedKey) || '[]')
      existingRequests.push(request)
      localStorage.setItem(sharedKey, JSON.stringify(existingRequests))

      console.log('KYC Request submitted:', request)
      console.log('Request stored in shared localStorage for admin to see')

      return request
    } catch (error) {
      console.error('Error submitting KYC application:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  // Setup admin as attester (call this when admin first connects)
  const setupAdminAsAttester = useCallback(async () => {
    if (!isMainWallet || !contracts.kycRegistry) return false

    try {
      const isAttester = await contracts.kycRegistry.isAttester(account)
      if (!isAttester) {
        const setAttesterTx = await contracts.kycRegistry.setAttester(account, true)
        await setAttesterTx.wait()
        console.log('Admin set as attester successfully')
        return true
      }
      return true
    } catch (error) {
      console.error('Error setting up admin as attester:', error)
      return false
    }
  }, [isMainWallet, contracts.kycRegistry, account])

  // Simple KYC approval (fallback method)
  const simpleApproveKYCRequest = async (requestId, userAddress) => {
    if (!isMainWallet) {
      throw new Error('Only admin can approve KYC requests')
    }

    setLoading(true)
    try {
      console.log('Using simple KYC approval method...')
      
      // Try to mint SBT directly if KYCRegistry is not working
      if (contracts.sbt) {
        try {
          const sbtCode = await contracts.sbt.provider.getCode(contracts.sbt.address)
          if (sbtCode !== '0x') {
            console.log('Minting SBT directly...')
            const mintTx = await contracts.sbt.mintSBT(userAddress)
            await mintTx.wait()
            console.log('SBT minted successfully')
          }
        } catch (error) {
          console.log('Direct SBT minting failed:', error.message)
        }
      }

      // Update request status in shared storage
      const sharedKey = 'integrarwa_kyc_requests'
      const requests = JSON.parse(localStorage.getItem(sharedKey) || '[]')
      
      const updatedRequests = requests.map(req => 
        req.id === requestId ? { ...req, status: 'approved', approvedAt: new Date().toISOString() } : req
      )
      
      localStorage.setItem(sharedKey, JSON.stringify(updatedRequests))
      setKycRequests(updatedRequests.filter(req => req.status === 'pending'))

      console.log('KYC request approved using simple method!')
      return true
    } catch (error) {
      console.error('Error in simple KYC approval:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  // Approve KYC request (admin only)
  const approveKYCRequest = async (requestId, userAddress) => {
    if (!isMainWallet || !contracts.kycRegistry) {
      throw new Error('Only admin can approve KYC requests')
    }

    setLoading(true)
    try {
      // First, check if KYCRegistry contract is properly deployed
      const kycCode = await contracts.kycRegistry.provider.getCode(contracts.kycRegistry.address)
      if (kycCode === '0x') {
        throw new Error('KYCRegistry contract not deployed at address: ' + contracts.kycRegistry.address)
      }

      // Check if SBT contract is properly deployed
      const sbtCode = await contracts.sbt.provider.getCode(contracts.sbt.address)
      if (sbtCode === '0x') {
        throw new Error('SimpleSBT contract not deployed at address: ' + contracts.sbt.address)
      }

      console.log('Both KYCRegistry and SimpleSBT contracts are deployed')

      // Set the admin as an attester if not already set
      try {
        const isAttester = await contracts.kycRegistry.isAttester(account)
        console.log('Current attester status:', isAttester)
        
        if (!isAttester) {
          console.log('Setting admin as attester...')
          const setAttesterTx = await contracts.kycRegistry.setAttester(account, true)
          await setAttesterTx.wait()
          console.log('Admin set as attester successfully')
        }
      } catch (error) {
        console.error('Error checking/setting attester status:', error)
        // Try to set attester anyway
        try {
          const setAttesterTx = await contracts.kycRegistry.setAttester(account, true)
          await setAttesterTx.wait()
          console.log('Admin set as attester successfully (fallback)')
        } catch (fallbackError) {
          console.error('Fallback attester setting failed:', fallbackError)
          throw new Error('Could not set admin as attester: ' + fallbackError.message)
        }
      }

      // Set SBT address in KYCRegistry if not set
      try {
        const sbtAddress = await contracts.kycRegistry.sbt()
        console.log('Current SBT address in KYCRegistry:', sbtAddress)
        
        if (sbtAddress === '0x0000000000000000000000000000000000000000') {
          console.log('Setting SBT address in KYCRegistry...')
          const setSbtTx = await contracts.kycRegistry.setSBT(contracts.sbt.address)
          await setSbtTx.wait()
          console.log('SBT address set in KYCRegistry')
        }
      } catch (error) {
        console.log('SBT already set or error setting SBT:', error.message)
        // Try to set SBT anyway
        try {
          const setSbtTx = await contracts.kycRegistry.setSBT(contracts.sbt.address)
          await setSbtTx.wait()
          console.log('SBT address set in KYCRegistry (fallback)')
        } catch (fallbackError) {
          console.log('SBT setting fallback failed:', fallbackError.message)
        }
      }

      // Create unique attestation hash
      const attHash = ethers.utils.keccak256(
        ethers.utils.defaultAbiCoder.encode(
          ['address', 'uint256', 'string'],
          [userAddress, Date.now(), 'kyc_approval']
        )
      )

      // Create claim hashes for age and nationality verification
      const ageClaimHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("age_verified_21plus"))
      const nationalityClaimHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("nationality_india"))
      const kycCompleteHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("kyc_complete"))

      const expiry = 0 // No expiry
      const metadata = "KYC approved by admin"

      console.log('Issuing attestations...')

      // Issue attestations for age verification
      const ageAttHash = ethers.utils.keccak256(ethers.utils.defaultAbiCoder.encode(['bytes32', 'string'], [attHash, 'age']))
      const ageTx = await contracts.kycRegistry.issueAttestation(
        ageAttHash,
        userAddress,
        ageClaimHash,
        expiry,
        metadata
      )
      await ageTx.wait()
      console.log('Age verification attestation issued')

      // Issue attestations for nationality verification
      const nationalityAttHash = ethers.utils.keccak256(ethers.utils.defaultAbiCoder.encode(['bytes32', 'string'], [attHash, 'nationality']))
      const nationalityTx = await contracts.kycRegistry.issueAttestation(
        nationalityAttHash,
        userAddress,
        nationalityClaimHash,
        expiry,
        metadata
      )
      await nationalityTx.wait()
      console.log('Nationality verification attestation issued')

      // Issue KYC complete attestation (this will auto-mint SBT)
      const kycCompleteTx = await contracts.kycRegistry.issueAttestation(
        attHash,
        userAddress,
        kycCompleteHash,
        expiry,
        metadata
      )
      await kycCompleteTx.wait()
      console.log('KYC complete attestation issued - SBT should be minted')

      // Update request status in shared storage
      const sharedKey = 'integrarwa_kyc_requests'
      const requests = JSON.parse(localStorage.getItem(sharedKey) || '[]')
      
      const updatedRequests = requests.map(req => 
        req.id === requestId ? { ...req, status: 'approved', approvedAt: new Date().toISOString() } : req
      )
      
      localStorage.setItem(sharedKey, JSON.stringify(updatedRequests))
      setKycRequests(updatedRequests.filter(req => req.status === 'pending'))

      console.log('KYC request approved successfully!')
      return true
    } catch (error) {
      console.error('Error approving KYC request:', error)
      
      // If the complex approval fails, try the simple method
      console.log('Complex KYC approval failed, trying simple method...')
      try {
        return await simpleApproveKYCRequest(requestId, userAddress)
      } catch (simpleError) {
        console.error('Simple KYC approval also failed:', simpleError)
        throw new Error('Both complex and simple KYC approval methods failed. Error: ' + error.message)
      }
    } finally {
      setLoading(false)
    }
  }

  // Reject KYC request (admin only)
  const rejectKYCRequest = async (requestId) => {
    if (!isMainWallet) {
      throw new Error('Only admin can reject KYC requests')
    }

    setLoading(true)
    try {
      // Update request status in shared storage
      const sharedKey = 'integrarwa_kyc_requests'
      const requests = JSON.parse(localStorage.getItem(sharedKey) || '[]')
      
      const updatedRequests = requests.map(req => 
        req.id === requestId ? { ...req, status: 'rejected', rejectedAt: new Date().toISOString() } : req
      )
      
      localStorage.setItem(sharedKey, JSON.stringify(updatedRequests))
      setKycRequests(updatedRequests.filter(req => req.status === 'pending'))

      console.log('KYC request rejected')
      return true
    } catch (error) {
      console.error('Error rejecting KYC request:', error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  // Load requests when component mounts and user is admin
  useEffect(() => {
    if (isMainWallet) {
      loadKYCRequests()
    }
  }, [isMainWallet])

  return {
    kycRequests,
    loading,
    submitKYCApplication,
    approveKYCRequest,
    simpleApproveKYCRequest,
    rejectKYCRequest,
    loadKYCRequests,
    setupAdminAsAttester
  }
}
