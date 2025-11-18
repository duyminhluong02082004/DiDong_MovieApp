const fs = require('fs');
const path = require('path');
const os = require('os');

function getLocalIpAddress() {
    const interfaces = os.networkInterfaces();
    
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // Skip over internal (loopback) and non-IPv4 addresses
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    
    return 'localhost';
}

function updateFrontendConfig() {
    const ipAddress = getLocalIpAddress();
    const port = process.env.PORT || 3000;
    const backendUrl = `http://${ipAddress}:${port}`;
    
    const frontendAppJsonPath = path.join(__dirname, '..', '..', 'frontend', 'app.json');
    
    try {
        // Read the app.json file
        const appJsonContent = fs.readFileSync(frontendAppJsonPath, 'utf8');
        const appJson = JSON.parse(appJsonContent);
        
        // Update the BACKEND_URL
        if (appJson.expo && appJson.expo.extra) {
            appJson.expo.extra.BACKEND_URL = backendUrl;
        } else {
            console.error('Invalid app.json structure');
            return;
        }
        
        // Write back to file with proper formatting
        fs.writeFileSync(frontendAppJsonPath, JSON.stringify(appJson, null, 4));
        
        console.log('✅ Frontend config updated successfully!');
        console.log(`📡 Backend URL: ${backendUrl}`);
        console.log(`🖥️  Local IP: ${ipAddress}`);
    } catch (error) {
        console.error('❌ Error updating frontend config:', error.message);
    }
}

updateFrontendConfig();
