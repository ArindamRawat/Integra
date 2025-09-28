import React from 'react'
import { motion } from 'framer-motion'
import { Building, MapPin, DollarSign, Coins, Eye } from 'lucide-react'

const PropertyCard = ({ property, onViewDetails }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const getPropertyTypeIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'commercial':
        return <Building className="w-5 h-5 text-blue-600" />
      case 'house':
        return <Building className="w-5 h-5 text-green-600" />
      case 'farm':
        return <Building className="w-5 h-5 text-yellow-600" />
      default:
        return <Building className="w-5 h-5 text-gray-600" />
    }
  }

  const getPropertyTypeColor = (type) => {
    switch (type.toLowerCase()) {
      case 'commercial':
        return 'bg-blue-100 text-blue-800'
      case 'house':
        return 'bg-green-100 text-green-800'
      case 'farm':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="card hover:shadow-lg transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-2">
          {getPropertyTypeIcon(property.type)}
          <h3 className="text-lg font-semibold text-secondary-900">
            {property.name}
          </h3>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPropertyTypeColor(property.type)}`}>
          {property.type}
        </span>
      </div>

      <div className="space-y-3">
        <div className="flex items-center space-x-2 text-secondary-600">
          <MapPin className="w-4 h-4" />
          <span className="text-sm">{property.location}</span>
        </div>

        <div className="flex items-center space-x-2 text-secondary-600">
          <DollarSign className="w-4 h-4" />
          <span className="text-sm font-medium">{formatCurrency(property.worth)}</span>
        </div>

        <div className="flex items-center space-x-2 text-secondary-600">
          <Coins className="w-4 h-4" />
          <span className="text-sm">{property.tokens || 0} tokens</span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-secondary-200">
        <div className="flex items-center justify-between">
          <div className="text-xs text-secondary-500">
            Token ID: #{property.tokenId}
          </div>
          <button
            onClick={() => onViewDetails(property)}
            className="btn-secondary text-xs flex items-center space-x-1"
          >
            <Eye className="w-3 h-3" />
            <span>View Details</span>
          </button>
        </div>
      </div>
    </motion.div>
  )
}

export default PropertyCard
