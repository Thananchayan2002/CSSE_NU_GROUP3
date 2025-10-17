# Environment Configuration

This frontend application uses environment variables to manage API endpoints and other configuration settings. This allows you to easily switch between different environments (development, staging, production) and different device types (emulator, simulator, physical device).

## Setup

1. **Copy the example environment file:**
   ```bash
   cp .env.example .env
   ```

2. **Edit the .env file** based on your setup:

### For Android Emulator:
```env
EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:5001/api
EXPO_PUBLIC_API_TEST_URL=http://10.0.2.2:5001/test
```

### For iOS Simulator:
```env
EXPO_PUBLIC_API_BASE_URL=http://localhost:5001/api
EXPO_PUBLIC_API_TEST_URL=http://localhost:5001/test
```

### For Physical Device:
```env
EXPO_PUBLIC_API_BASE_URL=http://YOUR_IP:5001/api
EXPO_PUBLIC_API_TEST_URL=http://YOUR_IP:5001/test
```

## Finding Your IP Address

### Windows:
```cmd
ipconfig
```
Look for "IPv4 Address" under your active network adapter.

### macOS/Linux:
```bash
ifconfig
```
Look for "inet" address under your active network interface.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `EXPO_PUBLIC_API_BASE_URL` | Base URL for API endpoints | `http://192.168.43.141:5001/api` |
| `EXPO_PUBLIC_API_TEST_URL` | URL for connection testing | `http://192.168.43.141:5001/test` |
| `EXPO_PUBLIC_PLACEHOLDER_IMAGE` | Default placeholder image URL | `https://via.placeholder.com/150` |

## Important Notes

1. **Restart Required**: After changing environment variables, restart the Expo development server:
   ```bash
   npm run clear
   ```

2. **Network Requirements**: For physical devices, ensure your phone and computer are on the same WiFi network.

3. **Backend Server**: Make sure your backend server is running on the correct port (default: 5001).

4. **EXPO_PUBLIC Prefix**: All environment variables in Expo must start with `EXPO_PUBLIC_` to be accessible in the app.

## Usage in Code

The application uses a centralized configuration file (`config/environment.js`) that manages all environment variables:

```javascript
import Config from '../config/environment';

// Use the configured API URL
const apiUrl = Config.API_BASE_URL;
```

This approach provides:
- ✅ Centralized configuration management
- ✅ Type-safe environment variable access
- ✅ Fallback values for all settings
- ✅ Easy switching between environments
- ✅ Device-specific URL handling