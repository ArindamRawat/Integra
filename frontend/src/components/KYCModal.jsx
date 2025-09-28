import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Shield, CheckCircle, User, Calendar, Globe, AlertCircle } from 'lucide-react'
import { useKYCApplication } from '../hooks/useKYCApplication'

const KYCApplicationModal = ({ isOpen, onClose }) => {
  const { submitKYCApplication } = useKYCApplication()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    nationality: 'India'
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.name || !formData.age || !formData.nationality) {
      alert('Please fill in all fields')
      return
    }

    if (parseInt(formData.age) < 21) {
      alert('You must be at least 21 years old to register properties')
      return
    }

    if (formData.nationality !== 'India') {
      alert('Currently only Indian nationals can register properties')
      return
    }

    setLoading(true)
    try {
      await submitKYCApplication(formData)
      setSuccess(true)
      setTimeout(() => {
        onClose()
        setSuccess(false)
        setFormData({ name: '', age: '', nationality: 'India' })
      }, 3000)
    } catch (error) {
      console.error('Error submitting KYC application:', error)
      alert('Error submitting KYC application: ' + error.message)
    } finally {
      setLoading(false)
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
        className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-primary-600" />
              <h3 className="text-lg font-semibold">KYC Application</h3>
            </div>
            <button
              onClick={onClose}
              className="text-secondary-400 hover:text-secondary-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {success ? (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-green-600 mb-2">
                Application Submitted!
              </h4>
              <p className="text-secondary-600 mb-4">
                Your KYC application has been submitted successfully.
              </p>
              <p className="text-sm text-secondary-500">
                The admin will review your application and approve it if all requirements are met.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <p className="text-sm text-blue-800 font-medium mb-1">
                        Privacy Notice
                      </p>
                      <p className="text-sm text-blue-700">
                        Your personal information is stored locally and will be reviewed by the admin. 
                        Only verification status is stored on-chain, not your personal details.
                      </p>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      <User className="w-4 h-4 inline mr-1" />
                      Full Name
                    </label>
                    <input
                      type="text"
                      className="w-full border border-secondary-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      <Calendar className="w-4 h-4 inline mr-1" />
                      Age
                    </label>
                    <input
                      type="number"
                      min="18"
                      max="120"
                      className="w-full border border-secondary-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="Enter your age"
                      value={formData.age}
                      onChange={(e) => setFormData({...formData, age: e.target.value})}
                      required
                    />
                    <p className="text-xs text-secondary-500 mt-1">
                      Must be 21 or older to register properties
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">
                      <Globe className="w-4 h-4 inline mr-1" />
                      Nationality
                    </label>
                    <select
                      className="w-full border border-secondary-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      value={formData.nationality}
                      onChange={(e) => setFormData({...formData, nationality: e.target.value})}
                      required
                    >
                      <option value="India">India</option>
                      <option value="Other" disabled>Other (Coming Soon)</option>
                    </select>
                    <p className="text-xs text-secondary-500 mt-1">
                      Currently only Indian nationals can register properties
                    </p>
                  </div>

                  <div className="flex space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={onClose}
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
                      {loading ? 'Submitting...' : 'Submit Application'}
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

export default KYCApplicationModal
