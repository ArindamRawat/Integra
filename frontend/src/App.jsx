import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Web3Provider } from './context/Web3Context'
import LandingPage from './pages/LandingPage'
import Dashboard from './pages/Dashboard'
import Header from './components/Header'
import ErrorBoundary from './components/ErrorBoundary'

function App() {
  return (
    <ErrorBoundary>
      <Web3Provider>
        <Router>
          <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
            <Header />
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/dashboard" element={<Dashboard />} />
            </Routes>
          </div>
        </Router>
      </Web3Provider>
    </ErrorBoundary>
  )
}

export default App
