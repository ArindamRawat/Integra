# IntegraRWA - Real World Assets Tokenization Platform

A privacy-preserving, compliance-first platform for real estate tokenization built with React, Vite, and Web3.

## 🚀 Features

- **Privacy-Preserving KYC**: ZK-first identity verification with soulbound tokens
- **Asset Registration**: Register real estate properties with verifiable ownership
- **Fractional Tokenization**: Convert properties into tradeable ERC-20 tokens
- **Compliant Trading**: Governance-controlled marketplace for fractional property trading
- **Role-Based UI**: Different interfaces for admin and users
- **Professional Design**: Smooth animations and modern UI

## 🛠 Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS
- **Animations**: Framer Motion, GSAP
- **Web3**: Ethers.js, Web3.js
- **Icons**: Lucide React
- **Styling**: Tailwind CSS with custom design system

## 📦 Installation

### Prerequisites

- Node.js 16+ 
- npm or yarn
- MetaMask wallet
- Deployed smart contracts

### Setup

1. **Clone and install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Update contract addresses:**
   Edit `src/context/Web3Context.jsx` and update the contract addresses:
   ```javascript
   const CONTRACT_ADDRESSES = {
     KYCRegistry: "YOUR_KYC_REGISTRY_ADDRESS",
     SimpleSBT: "YOUR_SBT_ADDRESS",
     ComplianceEngine: "YOUR_COMPLIANCE_ADDRESS",
     PropertyNFT: "YOUR_PROPERTY_NFT_ADDRESS",
     AssetToken: "YOUR_ASSET_TOKEN_ADDRESS",
     FractionalVault: "YOUR_VAULT_ADDRESS",
     Marketplace: "YOUR_MARKETPLACE_ADDRESS",
     PropertyRegistrar: "YOUR_REGISTRAR_ADDRESS"
   }
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗 Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Header.jsx      # Navigation header
│   │   ├── PropertyCard.jsx # Property display card
│   │   ├── KYCModal.jsx    # KYC approval modal
│   │   ├── PropertyModal.jsx # Property registration modal
│   │   ├── StatsCard.jsx   # Statistics display
│   │   ├── LoadingSpinner.jsx # Loading component
│   │   └── Toast.jsx       # Notification system
│   ├── context/           # React context providers
│   │   └── Web3Context.jsx # Web3 and wallet management
│   ├── hooks/             # Custom React hooks
│   │   ├── useContracts.js # Contract interaction hook
│   │   ├── useKYC.js      # KYC management hook
│   │   └── useProperties.js # Property management hook
│   ├── pages/             # Page components
│   │   ├── LandingPage.jsx # Homepage with animations
│   │   └── Dashboard.jsx   # Main dashboard
│   ├── utils/             # Utility functions
│   │   ├── constants.js   # App constants
│   │   └── helpers.js     # Helper functions
│   ├── App.jsx            # Main app component
│   └── main.jsx           # Entry point
├── public/                # Static assets
├── package.json           # Dependencies
├── vite.config.js         # Vite configuration
├── tailwind.config.js     # Tailwind configuration
└── README.md              # This file
```

## 🎨 Design System

### Colors
- **Primary**: Blue gradient (#0ea5e9 to #0369a1)
- **Secondary**: Gray scale (#f8fafc to #0f172a)
- **Success**: Green (#10b981)
- **Warning**: Yellow (#f59e0b)
- **Error**: Red (#ef4444)

### Typography
- **Font**: Inter (Google Fonts)
- **Weights**: 300, 400, 500, 600, 700, 800

### Components
- **Cards**: Rounded corners, subtle shadows
- **Buttons**: Primary, secondary, and ghost variants
- **Forms**: Clean inputs with focus states
- **Modals**: Backdrop blur with smooth animations

## 🔧 Smart Contract Integration

The frontend integrates with the following smart contracts:

1. **KYCRegistry**: KYC attestation management
2. **SimpleSBT**: Soulbound token for identity
3. **ComplianceEngine**: Transfer compliance checks
4. **PropertyRegistrar**: Property registration
5. **PropertyNFT**: Property NFT management
6. **AssetToken**: Fractional ownership tokens
7. **FractionalVault**: Tokenization vault
8. **Marketplace**: Token trading

## 🎯 User Flows

### For Regular Users:
1. Connect wallet
2. Apply for KYC (if not verified)
3. Register properties (after KYC)
4. View property tokens
5. Trade tokens

### For Admin (Main Wallet):
1. Connect main wallet
2. Approve KYC requests
3. View all properties
4. Manage platform settings

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel --prod
```

### Deploy to Netlify
```bash
npm run build
# Upload dist/ folder to Netlify
```

## 🎨 Customization

### Update Colors
Edit `tailwind.config.js`:
```javascript
colors: {
  primary: {
    // Your primary colors
  },
  secondary: {
    // Your secondary colors
  }
}
```

### Add Animations
Modify GSAP animations in `src/pages/LandingPage.jsx`:
```javascript
const tl = gsap.timeline()
tl.fromTo(heroRef.current, 
  { opacity: 0, y: 50 },
  { opacity: 1, y: 0, duration: 1, ease: "power2.out" }
)
```

## 🐛 Troubleshooting

### Common Issues:

1. **Wallet not connecting**: Ensure MetaMask is installed and unlocked
2. **Contract calls failing**: Check contract addresses and network
3. **Build errors**: Clear node_modules and reinstall dependencies
4. **Styling issues**: Ensure Tailwind CSS is properly configured

### Debug Mode:
Enable debug logging by adding to your browser console:
```javascript
localStorage.setItem('debug', 'true')
```

## 📄 License

MIT License - see LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📞 Support

For support, email support@integrarwa.com or create an issue on GitHub.