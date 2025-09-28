import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useWeb3 } from '../context/Web3Context'
import { Wallet, User, Settings } from 'lucide-react'

const Header = () => {
  const { account, isConnected, isMainWallet, connectWallet, disconnectWallet } = useWeb3()
  const location = useLocation()

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-secondary-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-primary-600 to-primary-800 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">I</span>
            </div>
            <span className="text-xl font-bold text-secondary-900">IntegraRWA</span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex space-x-8">
            <Link 
              to="/" 
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                location.pathname === '/' 
                  ? 'text-primary-600 bg-primary-50' 
                  : 'text-secondary-600 hover:text-secondary-900'
              }`}
            >
              Home
            </Link>
            <Link 
              to="/dashboard" 
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                location.pathname === '/dashboard' 
                  ? 'text-primary-600 bg-primary-50' 
                  : 'text-secondary-600 hover:text-secondary-900'
              }`}
            >
              Dashboard
            </Link>
          </nav>

          {/* Wallet Connection */}
          <div className="flex items-center space-x-4">
            {isConnected ? (
              <div className="flex items-center space-x-3">
                {isMainWallet && (
                  <div className="flex items-center space-x-1 bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                    <Settings className="w-3 h-3" />
                    <span>Admin</span>
                  </div>
                )}
                <div className="flex items-center space-x-2 bg-secondary-100 px-3 py-2 rounded-lg">
                  <Wallet className="w-4 h-4 text-secondary-600" />
                  <span className="text-sm font-medium text-secondary-700">
                    {formatAddress(account)}
                  </span>
                </div>
                <button
                  onClick={disconnectWallet}
                  className="text-secondary-600 hover:text-secondary-900 text-sm font-medium"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={connectWallet}
                className="btn-primary flex items-center space-x-2"
              >
                <Wallet className="w-4 h-4" />
                <span>Connect Wallet</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
