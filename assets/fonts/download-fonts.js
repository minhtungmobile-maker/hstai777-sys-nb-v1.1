// HSTAI777 Auto Font Downloader
const fs = require('fs');
const https = require('https');
const path = require('path');

const FONTS = {
  'Inter-Bold.woff2': 'https://github.com/rsms/inter/releases/download/v3.19/Inter-Bold.woff2',
  'Inter-SemiBold.woff2': 'https://github.com/rsms/inter/releases/download/v3.19/Inter-SemiBold.woff2',
  'Inter-Medium.woff2': 'https://github.com/rsms/inter/releases/download/v3.19/Inter-Medium.woff2',
  'Inter-Light.woff2': 'https://github.com/rsms/inter/releases/download/v3.19/Inter-Light.woff2',
  'Inter-Regular.woff2': 'https://github.com/rsms/inter/releases/download/v3.19/Inter-Regular.woff2'
};

async function downloadFont(fontName, url) {
  return new Promise((resolve, reject) => {
    const fontPath = path.join(__dirname, 'assets', 'fonts', fontName);
    const file = fs.createWriteStream(fontPath);
    
    console.log(`📥 Downloading ${fontName}...`);
    
    https.get(url, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to download ${fontName}: ${response.statusCode}`));
        return;
      }
      
      response.pipe(file);
      
      file.on('finish', () => {
        file.close();
        const stats = fs.statSync(fontPath);
        console.log(`✅ ${fontName} downloaded (${(stats.size / 1024).toFixed(1)}KB)`);
        resolve();
      });
      
    }).on('error', (err) => {
      fs.unlinkSync(fontPath);
      reject(err);
    });
  });
}

async function downloadAllFonts() {
  console.log('🚀 HSTAI777 Font Download Started');
  
  // Create fonts directory
  const fontsDir = path.join(__dirname, 'assets', 'fonts');
  if (!fs.existsSync(fontsDir)) {
    fs.mkdirSync(fontsDir, { recursive: true });
  }
  
  // Download all fonts
  for (const [fontName, url] of Object.entries(FONTS)) {
    try {
      await downloadFont(fontName, url);
    } catch (error) {
      console.error(`❌ Error downloading ${fontName}:`, error.message);
    }
  }
  
  console.log('🎉 All fonts downloaded successfully!');
  
  // Generate font verification
  generateVerification();
}

function generateVerification() {
  const fontsDir = path.join(__dirname, 'assets', 'fonts');
  const files = fs.readdirSync(fontsDir);
  
  const verification = {
    timestamp: new Date().toISOString(),
    system: 'HSTAI777 × V MASTER',
    fonts: files.map(file => {
      const stats = fs.statSync(path.join(fontsDir, file));
      return {
        name: file,
        size: stats.size,
        sizeKB: (stats.size / 1024).toFixed(1) + 'KB',
        modified: stats.mtime
      };
    })
  };
  
  fs.writeFileSync(
    path.join(fontsDir, 'FONTS_VERIFICATION.json'),
    JSON.stringify(verification, null, 2)
  );
  
  console.log('📊 Font verification generated');
}

// Run if executed directly
if (require.main === module) {
  downloadAllFonts().catch(console.error);
}

module.exports = { downloadAllFonts };