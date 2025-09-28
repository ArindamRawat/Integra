import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import { useWeb3 } from '../context/Web3Context'
import { useContracts } from './useContracts'

export const useKYC = () => {
  const { account, isMainWallet } = useWeb3()
  const { contracts } = useContracts()
  const [sbtBalance, setSbtBalance] = useState(0)
  const [isKYCVerified, setIsKYCVerified] = useState(false)
  const [hasAgeVerification, setHasAgeVerification] = useState(false)
  const [hasNationalityVerification, setHasNationalityVerification] = useState(false)
  const [loading, setLoading] = useState(true)

  const checkKYCStatus = async () => {
    if (!contracts.sbt || !contracts.compliance || !account) {
      setLoading(false)
      return
    }
    
    try {
      // Check if contracts are properly deployed
      const sbtCode = await contracts.sbt.provider.getCode(contracts.sbt.address)
      const complianceCode = await contracts.compliance.provider.getCode(contracts.compliance.address)
      
      if (sbtCode === '0x' || complianceCode === '0x') {
        console.warn('Contracts not properly deployed - using demo mode')
        
        // DEMO MODE: If contracts aren't deployed, simulate KYC verification
        // Check if user has submitted KYC request
        const sharedKey = 'integrarwa_kyc_requests'
        const requests = JSON.parse(localStorage.getItem(sharedKey) || '[]')
        const userRequest = requests.find(req => 
          req.address.toLowerCase() === account.toLowerCase() && req.status === 'approved'
        )
        
        if (userRequest) {
          console.log('Demo mode: User has approved KYC request, simulating verification')
          setSbtBalance(1)
          setIsKYCVerified(true)
          setHasAgeVerification(true)
          setHasNationalityVerification(true)
        } else {
          setSbtBalance(0)
          setIsKYCVerified(false)
          setHasAgeVerification(false)
          setHasNationalityVerification(false)
        }
        
        setLoading(false)
        return
      }

      // Check SBT balance
      const balance = await contracts.sbt.balanceOf(account)
      setSbtBalance(balance.toNumber())
      
      // Check compliance requirements
      let ageVerified = false
      let nationalityVerified = false
      
      try {
        ageVerified = await contracts.compliance.hasAgeVerification(account)
        nationalityVerified = await contracts.compliance.hasNationalityVerification(account)
      } catch (error) {
        console.log('Compliance checks failed, using SBT-only verification:', error.message)
        // If compliance checks fail, just check SBT balance
        ageVerified = balance.gt(0)
        nationalityVerified = balance.gt(0)
      }
      
      const canRegister = await contracts.compliance.canRegisterProperty(account)
      
      setHasAgeVerification(ageVerified)
      setHasNationalityVerification(nationalityVerified)
      setIsKYCVerified(balance.gt(0) && ageVerified && nationalityVerified)
      
      console.log('KYC Status Check:', {
        sbtBalance: balance.toNumber(),
        ageVerified,
        nationalityVerified,
        isKYCVerified: balance.gt(0) && ageVerified && nationalityVerified
      })
      
      // Auto-verify main wallet if it doesn't have SBT
      if (isMainWallet && balance.eq(0)) {
        try {
          const tx = await contracts.sbt.mintSBT(account)
          await tx.wait()
          setSbtBalance(1)
          setIsKYCVerified(true)
        } catch (error) {
          console.error('Error auto-verifying main wallet:', error)
        }
      }
    } catch (error) {
      console.error('Error checking KYC status:', error)
      // Don't crash the app, just set default values
      setSbtBalance(0)
      setIsKYCVerified(false)
      setHasAgeVerification(false)
      setHasNationalityVerification(false)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkKYCStatus()
  }, [contracts.sbt, contracts.compliance, account, isMainWallet])

  const canRegisterProperty = async (userAddress = account) => {
    if (!contracts.compliance || !userAddress) return false
    
    try {
      return await contracts.compliance.canRegisterProperty(userAddress)
    } catch (error) {
      console.error('Error checking property registration eligibility:', error)
      return false
    }
  }

  const checkComplianceStatus = async (userAddress = account) => {
    if (!contracts.compliance || !userAddress) return null
    
    try {
      const [ageVerified, nationalityVerified, canRegister, hasAnyAttestation] = await Promise.all([
        contracts.compliance.hasAgeVerification(userAddress),
        contracts.compliance.hasNationalityVerification(userAddress),
        contracts.compliance.canRegisterProperty(userAddress),
        contracts.compliance.hasAnyValidAttestation(userAddress)
      ])

      return {
        ageVerified,
        nationalityVerified,
        canRegister,
        hasAnyAttestation
      }
    } catch (error) {
      console.error('Error checking compliance status:', error)
      return null
    }
  }

  return {
    sbtBalance,
    isKYCVerified,
    hasAgeVerification,
    hasNationalityVerification,
    loading,
    canRegisterProperty,
    checkComplianceStatus,
    refreshKYCStatus: checkKYCStatus
  }
}
