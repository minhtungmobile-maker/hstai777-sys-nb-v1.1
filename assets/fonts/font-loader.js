// HSTAI777 Font Loader - Đảm bảo fonts luôn load
class FontLoader {
  constructor() {
    this.fonts = [
      {
        name: 'Inter Regular',
        url: 'assets/fonts/Inter-Regular.woff2',
        weight: '400'
      },
      {
        name: 'Inter SemiBold', 
        url: 'assets/fonts/Inter-SemiBold.woff2',
        weight: '600'
      },
      {
        name: 'Inter Bold',
        url: 'assets/fonts/Inter-Bold.woff2',
        weight: '700'
      }
    ];
    
    this.init();
  }
  
  async init() {
    // Preload fonts
    await this.preloadFonts();
    
    // Apply fonts when loaded
    this.applyFonts();
    
    // Fallback monitoring
    this.monitorFontUsage();
  }
  
  async preloadFonts() {
    const fontPromises = this.fonts.map(font => {
      return new Promise((resolve, reject) => {
        const fontFace = new FontFace('Inter', `url(${font.url})`, {
          weight: font.weight
        });
        
        document.fonts.add(fontFace);
        
        fontFace.load()
          .then(loadedFont => {
            console.log(`✅ Font loaded: ${font.name}`);
            resolve(loadedFont);
          })
          .catch(error => {
            console.warn(`⚠️ Font failed: ${font.name}`, error);
            resolve(null); // Continue even if font fails
          });
      });
    });
    
    await Promise.all(fontPromises);
  }
  
  applyFonts() {
    // Add loaded class
    document.documentElement.classList.add('fonts-loaded');
    
    // Remove loading class
    document.documentElement.classList.remove('fonts-loading');
    
    // Performance tracking
    const loadTime = performance.now();
    console.log(`📊 Fonts loaded in ${loadTime.toFixed(2)}ms`);
    
    // Send to analytics
    if (typeof gtag !== 'undefined') {
      gtag('event', 'fonts_loaded', {
        event_category: 'performance',
        event_label: 'font_loading',
        value: Math.round(loadTime)
      });
    }
  }
  
  monitorFontUsage() {
    // Check if fonts are actually being used
    setInterval(() => {
      const computedStyle = getComputedStyle(document.body);
      const fontFamily = computedStyle.fontFamily;
      
      if (!fontFamily.includes('Inter')) {
        console.warn('⚠️ Font fallback in use - Inter not detected');
        this.fallbackToSystemFonts();
      }
    }, 5000);
  }
  
  fallbackToSystemFonts() {
    // Emergency fallback
    document.documentElement.style.setProperty(
      '--font-family',
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    );
  }
  
  // Optimize for printing
  optimizeForPrint() {
    const style = document.createElement('style');
    style.textContent = `
      @media print {
        @font-face {
          font-family: 'Inter Print';
          src: local('Arial'), local('Helvetica');
        }
        body {
          font-family: 'Inter Print', sans-serif !important;
        }
      }
    `;
    document.head.appendChild(style);
  }
}

// Tự động khởi tạo
document.addEventListener('DOMContentLoaded', () => {
  window.HSTAI777FontLoader = new FontLoader();
});