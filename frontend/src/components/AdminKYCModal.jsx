import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { X, Shield, CheckCircle, XCircle, User, Calendar, Globe, Clock } from 'lucide-react'
import { useKYCApplication } from '../hooks/useKYCApplication'

const AdminKYCModal = ({ isOpen, onClose }) => {
  const { kycRequests, loading, approveKYCRequest, simpleApproveKYCRequest, rejectKYCRequest, loadKYCRequests } = useKYCApplication()
  const [actionLoading, setActionLoading] = useState(null)

  useEffect(() => {
    if (isOpen) {
      loadKYCRequests()
    }
  }, [isOpen, loadKYCRequests])

  const handleApprove = async (requestId, userAddress) => {
    setActionLoading(requestId)
    try {
      await approveKYCRequest(requestId, userAddress)
      alert('KYC request approved successfully!')
    } catch (error) {
      console.error('Error approving KYC:', error)
      alert('Error approving KYC: ' + error.message)
    } finally {
      setActionLoading(null)
    }
  }

  const handleSimpleApprove = async (requestId, userAddress) => {
    setActionLoading(requestId)
    try {
      await simpleApproveKYCRequest(requestId, userAddress)
      alert('KYC request approved using simple method!')
    } catch (error) {
      console.error('Error in simple approval:', error)
      alert('Error in simple approval: ' + error.message)
    } finally {
      setActionLoading(null)
    }
  }

  const handleReject = async (requestId) => {
    setActionLoading(requestId)
    try {
      await rejectKYCRequest(requestId)
      alert('KYC request rejected')
    } catch (error) {
      console.error('Error rejecting KYC:', error)
      alert('Error rejecting KYC: ' + error.message)
    } finally {
      setActionLoading(null)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-50'
      case 'approved': return 'text-green-600 bg-green-50'
      case 'rejected': return 'text-red-600 bg-red-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />
      case 'approved': return <CheckCircle className="w-4 h-4" />
      case 'rejected': return <XCircle className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
      >
        <div className="p-6 border-b border-secondary-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-primary-600" />
              <h3 className="text-lg font-semibold">KYC Request Management</h3>
            </div>
            <button
              onClick={onClose}
              className="text-secondary-400 hover:text-secondary-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : kycRequests.length === 0 ? (
            <div className="text-center py-8">
              <Shield className="w-12 h-12 text-secondary-400 mx-auto mb-4" />
              <p className="text-secondary-600">No KYC requests found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {kycRequests.map((request) => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border border-secondary-200 rounded-lg p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-secondary-500" />
                          <span className="font-medium text-secondary-900">{request.name}</span>
                        </div>
                        <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                          {getStatusIcon(request.status)}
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
                            onClick={() => handleReject(request.id)}
                            className="btn-secondary text-sm flex items-center space-x-1"
                            disabled={actionLoading === request.id}
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Reject</span>
                          </button>
                          <button
                            onClick={() => handleApprove(request.id, request.address)}
                            className="btn-primary text-sm flex items-center space-x-1"
                            disabled={actionLoading === request.id}
                          >
                            {actionLoading === request.id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            ) : (
                              <CheckCircle className="w-4 h-4" />
                            )}
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => handleSimpleApprove(request.id, request.address)}
                            className="bg-green-600 text-white px-3 py-1 rounded text-sm flex items-center space-x-1 hover:bg-green-700"
                            disabled={actionLoading === request.id}
                          >
                            <CheckCircle className="w-4 h-4" />
                            <span>Simple Approve</span>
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
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

export default AdminKYCModal
