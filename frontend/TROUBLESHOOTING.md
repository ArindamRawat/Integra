# Troubleshooting Guide

## Common Issues and Solutions

### 1. `npm run dev` not working

**Error**: Command not found or script errors

**Solutions**:
```bash
# Make sure you're in the frontend directory
cd frontend

# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall dependencies
npm install

# Try running again
npm run dev
```

### 2. Module not found errors

**Error**: Cannot resolve module 'react' or other modules

**Solutions**:
```bash
# Install missing dependencies
npm install react react-dom react-router-dom

# Or reinstall all dependencies
npm install
```

### 3. Vite configuration issues

**Error**: Vite config errors

**Solutions**:
- Make sure `vite.config.js` exists in the root
- Check that `@vitejs/plugin-react` is installed
- Verify Node.js version is 16+

### 4. Tailwind CSS not working

**Error**: Styles not applying

**Solutions**:
```bash
# Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer

# Initialize Tailwind
npx tailwindcss init -p
```

### 5. Port already in use

**Error**: Port 3000 is already in use

**Solutions**:
```bash
# Use a different port
npm run dev -- --port 3001

# Or kill the process using port 3000
npx kill-port 3000
```

### 6. Web3 connection issues

**Error**: Wallet not connecting

**Solutions**:
- Make sure MetaMask is installed
- Check that you're on the correct network
- Verify contract addresses in `Web3Context.jsx`

### 7. Build errors

**Error**: Build fails

**Solutions**:
```bash
# Clear build cache
rm -rf dist

# Reinstall dependencies
npm install

# Try building again
npm run build
```

## Quick Setup Commands

### For Windows:
```cmd
cd frontend
setup.bat
```

### For Mac/Linux:
```bash
cd frontend
chmod +x setup.sh
./setup.sh
```

### Manual Setup:
```bash
cd frontend
npm install
npm run dev
```

## System Requirements

- **Node.js**: Version 16 or higher
- **npm**: Version 7 or higher
- **Browser**: Chrome, Firefox, Safari, or Edge
- **MetaMask**: For Web3 functionality

## Getting Help

If you're still having issues:

1. Check the console for error messages
2. Verify all dependencies are installed
3. Make sure you're using the correct Node.js version
4. Try clearing all caches and reinstalling

## Development Tips

- Use `npm run dev` for development
- Use `npm run build` for production builds
- Check browser console for JavaScript errors
- Verify network connection for Web3 features
