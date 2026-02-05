// HSTAI 777 PWA Features
class HSTAIPWA {
  constructor() {
    this.isPWA = window.matchMedia('(display-mode: standalone)').matches;
    this.deferredPrompt = null;
    this.init();
  }
  
  init() {
    this.registerServiceWorker();
    this.setupInstallPrompt();
    this.checkConnectivity();
    this.setupBackgroundSync();
    this.setupPushNotifications();
  }
  
  // Register Service Worker
  async registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/service-worker.js', {
          scope: '/',
          updateViaCache: 'none'
        });
        
        console.log('✅ Service Worker registered:', registration.scope);
        
        // Check for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          console.log('🔄 New Service Worker installing...');
          
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              this.showUpdateNotification();
            }
          });
        });
        
        // Listen for messages from SW
        navigator.serviceWorker.addEventListener('message', event => {
          this.handleSWMessage(event);
        });
        
      } catch (error) {
        console.error('❌ Service Worker registration failed:', error);
      }
    }
  }
  
  // PWA Install Prompt
  setupInstallPrompt() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.showInstallButton();
    });
    
    window.addEventListener('appinstalled', () => {
      console.log('✅ PWA installed successfully');
      this.deferredPrompt = null;
      this.trackEvent('pwa_installed');
    });
  }
  
  showInstallButton() {
    // Create install button in UI
    const installBtn = document.createElement('button');
    installBtn.id = 'pwa-install-btn';
    installBtn.className = 'pwa-install-btn';
    installBtn.innerHTML = '📱 Cài đặt App';
    installBtn.addEventListener('click', () => this.installPWA());
    
    document.body.appendChild(installBtn);
    
    // Auto hide after 30 seconds
    setTimeout(() => {
      installBtn.style.display = 'none';
    }, 30000);
  }
  
  async installPWA() {
    if (!this.deferredPrompt) return;
    
    this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;
    
    console.log(`User ${outcome} the install prompt`);
    this.deferredPrompt = null;
    
    // Hide install button
    const installBtn = document.getElementById('pwa-install-btn');
    if (installBtn) installBtn.remove();
  }
  
  // Update Notification
  showUpdateNotification() {
    if (confirm('Phiên bản mới đã sẵn sàng! Tải ngay?')) {
      window.location.reload();
    }
  }
  
  // Offline Detection
  checkConnectivity() {
    const updateOnlineStatus = () => {
      const isOnline = navigator.onLine;
      document.documentElement.classList.toggle('offline', !isOnline);
      
      if (!isOnline) {
        this.showOfflineMessage();
      } else {
        this.hideOfflineMessage();
      }
    };
    
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    updateOnlineStatus(); // Initial check
  }
  
  showOfflineMessage() {
    let offlineMsg = document.getElementById('offline-message');
    if (!offlineMsg) {
      offlineMsg = document.createElement('div');
      offlineMsg.id = 'offline-message';
      offlineMsg.className = 'offline-message';
      offlineMsg.innerHTML = `
        <div class="offline-content">
          <span>⚠️ Đang ngoại tuyến. Dữ liệu sẽ được đồng bộ khi có mạng.</span>
          <button onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
      `;
      document.body.appendChild(offlineMsg);
    }
  }
  
  hideOfflineMessage() {
    const offlineMsg = document.getElementById('offline-message');
    if (offlineMsg) offlineMsg.remove();
  }
  
  // Background Sync
  async setupBackgroundSync() {
    if ('sync' in registration) {
      try {
        await registration.sync.register('sync-form-data');
        console.log('✅ Background sync registered');
      } catch (error) {
        console.log('Background sync not supported:', error);
      }
    }
  }
  
  // Push Notifications
  async setupPushNotifications() {
    if ('PushManager' in window && 'Notification' in window) {
      const permission = await Notification.requestPermission();
      
      if (permission === 'granted') {
        this.subscribeToPush();
      }
    }
  }
  
  async subscribeToPush() {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array('BHx3Y...') // Your VAPID key
      });
      
      // Send subscription to server
      await this.sendSubscriptionToServer(subscription);
      console.log('✅ Push notification subscribed');
      
    } catch (error) {
      console.error('Failed to subscribe to push:', error);
    }
  }
  
  // Utility Functions
  urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/\-/g, '+')
      .replace(/_/g, '/');
    
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }
  
  async sendSubscriptionToServer(subscription) {
    // Send to your backend
    return fetch('/api/push-subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(subscription)
    });
  }
  
  handleSWMessage(event) {
    switch (event.data.type) {
      case 'CACHE_UPDATED':
        console.log('🔄 Cache updated:', event.data.version);
        break;
      case 'FORM_SYNCED':
        this.showNotification('✅ Dữ liệu đã đồng bộ');
        break;
    }
  }
  
  showNotification(message) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('HSTAI 777', {
        body: message,
        icon: '/images/icon-192x192.png'
      });
    }
  }
  
  trackEvent(eventName, data = {}) {
    // Analytics tracking
    if (typeof gtag !== 'undefined') {
      gtag('event', eventName, data);
    }
    
    // Log to console in dev
    console.log(`📊 Event: ${eventName}`, data);
  }
  
  // Share API
  async shareContent(title, text, url) {
    if (navigator.share) {
      try {
        await navigator.share({
          title: title || 'HSTAI 777 × V MASTER',
          text: text || 'Tập đoàn Cá nhân Toàn cầu - Rủi ro = 0',
          url: url || window.location.href
        });
        console.log('✅ Content shared successfully');
      } catch (error) {
        console.log('❌ Sharing cancelled:', error);
      }
    }
  }
  
  // Badge API (if supported)
  setBadge(count) {
    if ('setAppBadge' in navigator) {
      navigator.setAppBadge(count).catch(console.error);
    }
  }
  
  clearBadge() {
    if ('clearAppBadge' in navigator) {
      navigator.clearAppBadge().catch(console.error);
    }
  }
}

// Initialize PWA when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.HSTAIPWA = new HSTAIPWA();
  
  // Add PWA install button style
  const style = document.createElement('style');
  style.textContent = `
    .pwa-install-btn {
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: #00695c;
      color: white;
      border: none;
      border-radius: 25px;
      padding: 12px 24px;
      font-weight: bold;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      cursor: pointer;
      z-index: 10000;
      transition: all 0.3s;
    }
    
    .pwa-install-btn:hover {
      background: #004d40;
      transform: translateY(-2px);
    }
    
    .offline-message {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      background: #ff9800;
      color: white;
      padding: 10px;
      text-align: center;
      z-index: 10001;
    }
    
    .offline-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .offline-content button {
      background: none;
      border: none;
      color: white;
      font-size: 20px;
      cursor: pointer;
      padding: 0 10px;
    }
  `;
  document.head.appendChild(style);
});