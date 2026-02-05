// HSTAI777 Worship Page JavaScript
// Version: 1.0.0
// Purpose: Enhanced functionality for worship page

class WorshipPage {
    constructor() {
        this.currentPrayerIndex = 0;
        this.bibleVerses = [];
        this.prayerNotifications = [];
        this.init();
    }
    
    async init() {
        console.log('🙏 HSTAI777 Worship Page Initialized');
        
        // Load Bible verses from API or local storage
        await this.loadBibleVerses();
        
        // Setup prayer time checker
        this.setupPrayerTimeChecker();
        
        // Setup interactive elements
        this.setupInteractiveElements();
        
        // Setup devotional subscription
        this.setupDevotionalSubscription();
        
        // Setup community platform links
        this.setupCommunityPlatforms();
    }
    
    async loadBibleVerses() {
        try {
            // Try to load from API first
            const response = await fetch('/api/bible-verses');
            if (response.ok) {
                this.bibleVerses = await response.json();
            } else {
                // Fallback to local verses
                this.bibleVerses = this.getDefaultVerses();
            }
        } catch (error) {
            console.log('Using default Bible verses');
            this.bibleVerses = this.getDefaultVerses();
        }
    }
    
    getDefaultVerses() {
        return [
            {
                id: 1,
                text: "Hãy hết lòng làm việc như làm cho Chúa, chứ không phải cho người ta, vì biết rằng anh em sẽ nhận được phần thưởng từ Chúa làm cơ nghiệp. Hãy phục vụ Chúa là Đấng Christ.",
                reference: "Cô-lô-se 3:23-24",
                category: "work"
            },
            {
                id: 2,
                text: "Đức Giê-hô-va sẽ bảo vệ bạn khi ra khi vào, từ bây giờ cho đến đời đời.",
                reference: "Thi thiên 121:8",
                category: "protection"
            },
            {
                id: 3,
                text: "Mọi việc đều có thể làm được đối với người tin.",
                reference: "Mác 9:23",
                category: "faith"
            },
            {
                id: 4,
                text: "Chúa là Đấng chăn giữ tôi, tôi sẽ chẳng thiếu thốn gì.",
                reference: "Thi thiên 23:1",
                category: "provision"
            },
            {
                id: 5,
                text: "Hãy trao mọi lo lắng cho Ngài, vì Ngài luôn quan tâm đến bạn.",
                reference: "1 Phi-e-rơ 5:7",
                category: "peace"
            }
        ];
    }
    
    setupPrayerTimeChecker() {
        // Check prayer times every minute
        setInterval(() => {
            this.updatePrayerTimes();
        }, 60000);
        
        // Initial update
        this.updatePrayerTimes();
    }
    
    updatePrayerTimes() {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();
        
        const prayerTimes = [
            { start: 6 * 60, end: 6 * 60 + 30, element: '.prayer-time:nth-child(1)' },
            { start: 12 * 60, end: 12 * 60 + 15, element: '.prayer-time:nth-child(2)' },
            { start: 21 * 60, end: 21 * 60 + 30, element: '.prayer-time:nth-child(3)' }
        ];
        
        // Remove active class from all
        document.querySelectorAll('.prayer-time').forEach(el => {
            el.classList.remove('active');
            const status = el.querySelector('.status');
            if (status) status.textContent = '';
        });
        
        // Find current prayer time
        let currentPrayer = null;
        for (const prayer of prayerTimes) {
            if (currentTime >= prayer.start && currentTime <= prayer.end) {
                currentPrayer = prayer;
                break;
            }
        }
        
        // If no current prayer, find next prayer
        if (!currentPrayer) {
            for (const prayer of prayerTimes) {
                if (currentTime < prayer.start) {
                    currentPrayer = prayer;
                    break;
                }
            }
        }
        
        // Update UI
        if (currentPrayer) {
            const element = document.querySelector(currentPrayer.element);
            if (element) {
                element.classList.add('active');
                const status = element.querySelector('.status');
                if (status) {
                    const isCurrent = currentTime >= currentPrayer.start && currentTime <= currentPrayer.end;
                    status.textContent = isCurrent ? 'Đang diễn ra' : 'Tiếp theo';
                }
            }
        }
        
        // Update countdown if needed
        this.updatePrayerCountdown();
    }
    
    updatePrayerCountdown() {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();
        
        const prayerTimes = [6 * 60, 12 * 60, 21 * 60];
        let nextPrayerTime = null;
        
        for (const prayerTime of prayerTimes) {
            if (currentTime < prayerTime) {
                nextPrayerTime = prayerTime;
                break;
            }
        }
        
        // If no prayer time found today, use first prayer tomorrow
        if (!nextPrayerTime) {
            nextPrayerTime = prayerTimes[0] + 24 * 60;
        }
        
        const minutesLeft = nextPrayerTime - currentTime;
        const hours = Math.floor(minutesLeft / 60);
        const minutes = minutesLeft % 60;
        
        // Update countdown display if element exists
        const countdownElement = document.getElementById('prayer-countdown');
        if (countdownElement) {
            countdownElement.textContent = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        }
    }
    
    setupInteractiveElements() {
        // New verse button
        document.getElementById('new-verse')?.addEventListener('click', () => {
            this.showRandomVerse();
        });
        
        // Share verse button
        document.getElementById('share-verse')?.addEventListener('click', () => {
            this.shareCurrentVerse();
        });
        
        // Save verse button
        document.getElementById('save-verse')?.addEventListener('click', () => {
            this.saveCurrentVerse();
        });
        
        // Prayer notification toggle
        document.getElementById('enable-prayer-notifications')?.addEventListener('click', (e) => {
            this.togglePrayerNotifications(e.target);
        });
        
        // Community join buttons
        document.querySelectorAll('.community-card .btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.trackCommunityJoin(e.target.closest('.community-card').querySelector('h3').textContent);
            });
        });
    }
    
    showRandomVerse() {
        if (this.bibleVerses.length === 0) return;
        
        // Get random verse (different from current)
        let randomIndex;
        do {
            randomIndex = Math.floor(Math.random() * this.bibleVerses.length);
        } while (randomIndex === this.currentPrayerIndex);
        
        this.currentPrayerIndex = randomIndex;
        const verse = this.bibleVerses[randomIndex];
        
        // Update DOM
        document.getElementById('daily-verse').textContent = `"${verse.text}"`;
        document.getElementById('verse-reference').textContent = verse.reference;
        
        // Add animation
        const verseElement = document.getElementById('daily-verse');
        verseElement.style.opacity = '0';
        setTimeout(() => {
            verseElement.style.transition = 'opacity 0.5s';
            verseElement.style.opacity = '1';
        }, 10);
    }
    
    async shareCurrentVerse() {
        const verse = document.getElementById('daily-verse').textContent;
        const reference = document.getElementById('verse-reference').textContent;
        
        const shareData = {
            title: 'Câu Kinh Thánh từ HSTAI777',
            text: `${verse} - ${reference}`,
            url: window.location.href
        };
        
        try {
            if (navigator.share) {
                await navigator.share(shareData);
                console.log('Verse shared successfully');
            } else {
                // Fallback: Copy to clipboard
                await navigator.clipboard.writeText(`${verse}\n- ${reference}`);
                this.showNotification('Đã sao chép vào clipboard!', 'success');
            }
        } catch (error) {
            console.log('Sharing cancelled or failed:', error);
        }
    }
    
    saveCurrentVerse() {
        const verse = document.getElementById('daily-verse').textContent;
        const reference = document.getElementById('verse-reference').textContent;
        
        // Save to localStorage
        const savedVerses = JSON.parse(localStorage.getItem('hstai777_saved_verses') || '[]');
        savedVerses.push({
            text: verse,
            reference: reference,
            savedAt: new Date().toISOString()
        });
        
        localStorage.setItem('hstai777_saved_verses', JSON.stringify(savedVerses));
        
        // Show confirmation
        this.showNotification('Đã lưu câu Kinh Thánh!', 'success');
    }
    
    async togglePrayerNotifications(button) {
        if (!('Notification' in window)) {
            this.showNotification('Trình duyệt không hỗ trợ thông báo', 'warning');
            return;
        }
        
        if (Notification.permission === 'granted') {
            // Already granted, toggle off
            this.prayerNotifications = [];
            button.innerHTML = '<i class="fas fa-bell"></i> Bật thông báo';
            this.showNotification('Đã tắt thông báo cầu nguyện', 'info');
        } else if (Notification.permission !== 'denied') {
            // Request permission
            const permission = await Notification.requestPermission();
            
            if (permission === 'granted') {
                this.schedulePrayerNotifications();
                button.innerHTML = '<i class="fas fa-bell-slash"></i> Tắt thông báo';
                this.showNotification('Đã bật thông báo cầu nguyện!', 'success');
            }
        } else {
            this.showNotification('Vui lòng cho phép thông báo trong cài đặt trình duyệt', 'warning');
        }
    }
    
    schedulePrayerNotifications() {
        // Clear existing notifications
        this.prayerNotifications.forEach(clearTimeout);
        this.prayerNotifications = [];
        
        const prayerTimes = [
            { hour: 6, minute: 0, title: 'cầu nguyện sáng' },
            { hour: 12, minute: 0, title: 'cầu nguyện trưa' },
            { hour: 21, minute: 0, title: 'cầu nguyện tối' }
        ];
        
        prayerTimes.forEach(time => {
            const now = new Date();
            const prayerTime = new Date();
            prayerTime.setHours(time.hour, time.minute, 0, 0);
            
            // If prayer time has passed today, schedule for tomorrow
            if (prayerTime < now) {
                prayerTime.setDate(prayerTime.getDate() + 1);
            }
            
            const delay = prayerTime.getTime() - now.getTime();
            
            const timeoutId = setTimeout(() => {
                if (Notification.permission === 'granted') {
                    new Notification('HSTAI777 - Giờ cầu nguyện', {
                        body: `Đã đến giờ ${time.title}. Hãy dành thời gian cầu nguyện và suy gẫm.`,
                        icon: '/images/icon-192x192.png',
                        badge: '/images/icon-72x72.png',
                        tag: `prayer-${time.hour}`
                    });
                    
                    // Schedule next notification
                    this.schedulePrayerNotifications();
                }
            }, delay);
            
            this.prayerNotifications.push(timeoutId);
        });
    }
    
    setupDevotionalSubscription() {
        const form = document.getElementById('devotional-subscription');
        if (!form) return;
        
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = form.querySelector('input[type="email"]').value;
            
            try {
                // Submit to API
                const response = await fetch('/api/subscribe-devotional', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email })
                });
                
                if (response.ok) {
                    this.showNotification('Đăng ký thành công! Kiểm tra email để xác nhận.', 'success');
                    form.reset();
                } else {
                    throw new Error('Subscription failed');
                }
            } catch (error) {
                this.showNotification('Đăng ký không thành công. Vui lòng thử lại.', 'error');
            }
        });
    }
    
    setupCommunityPlatforms() {
        // Add tracking to community platform links
        document.querySelectorAll('.platform-link').forEach(link => {
            link.addEventListener('click', (e) => {
                const platform = e.target.closest('.platform-link').textContent.trim();
                this.trackPlatformClick(platform);
            });
        });
    }
    
    trackCommunityJoin(communityName) {
        // Analytics tracking
        if (typeof gtag !== 'undefined') {
            gtag('event', 'community_join', {
                'event_category': 'worship',
                'event_label': communityName
            });
        }
        
        console.log(`User joined community: ${communityName}`);
    }
    
    trackPlatformClick(platform) {
        // Analytics tracking
        if (typeof gtag !== 'undefined') {
            gtag('event', 'platform_click', {
                'event_category': 'community',
                'event_label': platform
            });
        }
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span>${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;
        
        // Add styles if not exists
        if (!document.querySelector('#notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: white;
                    border-radius: 8px;
                    box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                    z-index: 10000;
                    animation: slideIn 0.3s ease;
                    max-width: 350px;
                }
                
                .notification-success {
                    border-left: 4px solid #4caf50;
                }
                
                .notification-error {
                    border-left: 4px solid #f44336;
                }
                
                .notification-warning {
                    border-left: 4px solid #ff9800;
                }
                
                .notification-info {
                    border-left: 4px solid #2196f3;
                }
                
                .notification-content {
                    padding: 15px 20px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                
                .notification-close {
                    background: none;
                    border: none;
                    font-size: 20px;
                    cursor: pointer;
                    margin-left: 15px;
                    color: #666;
                }
                
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(styles);
        }
        
        // Add to DOM
        document.body.appendChild(notification);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 5000);
        
        // Close button
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.WorshipPage = new WorshipPage();
    
    // Add animation to value cards on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.value-card').forEach(card => {
        observer.observe(card);
    });
    
    // Add CSS for animations
    const animationStyles = document.createElement('style');
    animationStyles.textContent = `
        .value-card {
            opacity: 0;
            transform: translateY(30px);
            transition: opacity 0.6s ease, transform 0.6s ease;
        }
        
        .value-card.animate-in {
            opacity: 1;
            transform: translateY(0);
        }
        
        .value-card:nth-child(1) { transition-delay: 0.1s; }
        .value-card:nth-child(2) { transition-delay: 0.2s; }
        .value-card:nth-child(3) { transition-delay: 0.3s; }
        .value-card:nth-child(4) { transition-delay: 0.4s; }
        .value-card:nth-child(5) { transition-delay: 0.5s; }
        .value-card:nth-child(6) { transition-delay: 0.6s; }
    `;
    document.head.appendChild(animationStyles);
});