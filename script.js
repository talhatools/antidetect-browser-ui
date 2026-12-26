document.addEventListener('DOMContentLoaded', function() {
    // Modal functionality
    const createBtn = document.querySelector('.create-btn');
    const modal = document.getElementById('createBrowserModal');
    const closeBtn = document.querySelector('.close');
    const cancelBtn = document.querySelector('.cancel-btn');
    const browsersContainer = document.querySelector('.browsers');
    const searchInput = document.querySelector('.search-bar input');

    // Open modal
    createBtn.addEventListener('click', function() {
        modal.style.display = 'block';
    });

    // Close modal
    function closeModal() {
        modal.style.display = 'none';
    }

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    // Create new browser card
    document.querySelector('.modal-footer .create-btn').addEventListener('click', function() {
        const formInputs = modal.querySelectorAll('input, select');
        const browserData = {};
        
        formInputs.forEach(input => {
            if (input.previousElementSibling && input.previousElementSibling.tagName === 'LABEL') {
                const key = input.previousElementSibling.textContent.toLowerCase().replace(/\s+/g, '_');
                browserData[key] = input.value;
            }
        });
        
        // Create new browser card with the form data
        const newBrowserCard = createBrowserCard(browserData);
        browsersContainer.appendChild(newBrowserCard);
        
        // Reset form and close modal
        formInputs.forEach(input => {
            if (input.tagName === 'INPUT') {
                input.value = '';
            }
        });
        
        closeModal();
    });

    // Create browser card element
    function createBrowserCard(data) {
        const browserName = data.browser_name || 'New Browser';
        const browserType = data.browser_type || 'Chrome';
        const os = data.operating_system || 'Windows 10';
        const proxy = data.proxy || 'No Proxy';
        const userAgent = data.user_agent || `${browserType} (default)`;
        
        const cardDiv = document.createElement('div');
        cardDiv.className = 'browser-card';
        
        cardDiv.innerHTML = `
            <div class="card-top">
                <div class="browser-info">
                    <img src="https://via.placeholder.com/30" alt="${browserType}">
                    <div>
                        <h3>${browserName}</h3>
                        <p>${browserType}</p>
                    </div>
                </div>
                <div class="browser-actions">
                    <i class="fas fa-ellipsis-h"></i>
                </div>
            </div>
            <div class="card-content">
                <div class="proxy">
                    <i class="fas fa-globe"></i>
                    <span>${proxy}</span>
                </div>
                <div class="fingerprint">
                    <i class="fas fa-fingerprint"></i>
                    <span>${os}</span>
                </div>
                <div class="user-agent">
                    <i class="fas fa-user-secret"></i>
                    <span>${userAgent}</span>
                </div>
            </div>
            <div class="card-footer">
                <button class="launch-btn">Launch</button>
                <div class="last-used">Just created</div>
            </div>
        `;
        
        // Add launch functionality
        const launchBtn = cardDiv.querySelector('.launch-btn');
        launchBtn.addEventListener('click', function() {
            launchBrowser(browserName, browserType, os, proxy, userAgent);
        });
        
        // Add context menu for the three dots
        const menuBtn = cardDiv.querySelector('.browser-actions');
        menuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            showContextMenu(cardDiv, browserName);
        });
        
        return cardDiv;
    }

    // Browser search functionality
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        const browserCards = document.querySelectorAll('.browser-card');
        
        browserCards.forEach(card => {
            const browserName = card.querySelector('.browser-info h3').textContent.toLowerCase();
            const browserType = card.querySelector('.browser-info p').textContent.toLowerCase();
            const os = card.querySelector('.fingerprint span').textContent.toLowerCase();
            const proxy = card.querySelector('.proxy span').textContent.toLowerCase();
            
            if (
                browserName.includes(searchTerm) || 
                browserType.includes(searchTerm) || 
                os.includes(searchTerm) || 
                proxy.includes(searchTerm)
            ) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });

    // Context menu for browser cards
    function showContextMenu(card, browserName) {
        // Remove any existing context menus
        const existingMenu = document.querySelector('.context-menu');
        if (existingMenu) {
            existingMenu.remove();
        }
        
        // Create context menu
        const menuDiv = document.createElement('div');
        menuDiv.className = 'context-menu';
        menuDiv.innerHTML = `
            <ul>
                <li data-action="edit"><i class="fas fa-edit"></i> Edit</li>
                <li data-action="duplicate"><i class="fas fa-copy"></i> Duplicate</li>
                <li data-action="export"><i class="fas fa-file-export"></i> Export</li>
                <li data-action="delete" class="delete"><i class="fas fa-trash"></i> Delete</li>
            </ul>
        `;
        
        // Position the menu
        const rect = card.querySelector('.browser-actions').getBoundingClientRect();
        menuDiv.style.position = 'absolute';
        menuDiv.style.top = `${rect.bottom + 5}px`;
        menuDiv.style.left = `${rect.left - 100}px`;
        menuDiv.style.backgroundColor = 'white';
        menuDiv.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        menuDiv.style.borderRadius = '8px';
        menuDiv.style.padding = '5px 0';
        menuDiv.style.zIndex = '100';
        
        menuDiv.querySelectorAll('li').forEach(item => {
            item.style.padding = '8px 15px';
            item.style.cursor = 'pointer';
            item.style.display = 'flex';
            item.style.alignItems = 'center';
            item.style.gap = '8px';
            item.style.fontSize = '14px';
            
            item.addEventListener('mouseover', () => {
                item.style.backgroundColor = 'var(--hover-color)';
            });
            
            item.addEventListener('mouseout', () => {
                item.style.backgroundColor = 'transparent';
            });
            
            if (item.classList.contains('delete')) {
                item.style.color = '#e63946';
            }
        });
        
        // Add event listeners for context menu items
        menuDiv.addEventListener('click', function(e) {
            const action = e.target.closest('li').dataset.action;
            
            switch(action) {
                case 'edit':
                    // Open edit modal - would need to implement this
                    alert(`Editing ${browserName}`);
                    break;
                case 'duplicate':
                    // Clone the browser card
                    const clone = card.cloneNode(true);
                    const cloneName = `${browserName} (Copy)`;
                    clone.querySelector('.browser-info h3').textContent = cloneName;
                    browsersContainer.appendChild(clone);
                    break;
                case 'export':
                    // Export browser data
                    alert(`Exporting ${browserName}`);
                    break;
                case 'delete':
                    // Delete browser
                    if (confirm(`Are you sure you want to delete ${browserName}?`)) {
                        card.remove();
                    }
                    break;
            }
            
            menuDiv.remove();
        });
        
        document.body.appendChild(menuDiv);
        
        // Close menu when clicking elsewhere
        document.addEventListener('click', function closeMenu() {
            menuDiv.remove();
            document.removeEventListener('click', closeMenu);
        });
    }

    // Launch browser functionality
    function launchBrowser(name, type, os, proxy, userAgent) {
        // This would connect to a backend system in a real application
        console.log(`Launching browser: ${name}`);
        
        // Create a mock browser window
        const browserWindow = document.createElement('div');
        browserWindow.className = 'browser-window';
        browserWindow.innerHTML = `
            <div class="browser-header">
                <div class="window-controls">
                    <span class="control close"></span>
                    <span class="control minimize"></span>
                    <span class="control maximize"></span>
                </div>
                <div class="browser-tabs">
                    <div class="tab active">New Tab</div>
                    <div class="new-tab">+</div>
                </div>
                <div class="browser-actions">
                    <span class="action"><i class="fas fa-cog"></i></span>
                </div>
            </div>
            <div class="address-bar">
                <div class="navigation">
                    <span class="nav-btn back"><i class="fas fa-arrow-left"></i></span>
                    <span class="nav-btn forward"><i class="fas fa-arrow-right"></i></span>
                    <span class="nav-btn reload"><i class="fas fa-redo"></i></span>
                </div>
                <div class="url-input">
                    <span class="protocol">https://</span>
                    <input type="text" value="browser.test" />
                </div>
            </div>
            <div class="browser-content">
                <div class="browser-info-display">
                    <h2>Browser Information</h2>
                    <div class="info-item">
                        <span class="label">Name:</span>
                        <span class="value">${name}</span>
                    </div>
                    <div class="info-item">
                        <span class="label">Browser:</span>
                        <span class="value">${type}</span>
                    </div>
                    <div class="info-item">
                        <span class="label">Operating System:</span>
                        <span class="value">${os}</span>
                    </div>
                    <div class="info-item">
                        <span class="label">Proxy:</span>
                        <span class="value">${proxy}</span>
                    </div>
                    <div class="info-item">
                        <span class="label">User Agent:</span>
                        <span class="value">${userAgent}</span>
                    </div>
                    <div class="info-item">
                        <span class="label">IP Address:</span>
                        <span class="value">${generateRandomIP()}</span>
                    </div>
                    <div class="info-item">
                        <span class="label">Canvas Fingerprint:</span>
                        <span class="value">Randomized</span>
                    </div>
                    <div class="info-item">
                        <span class="label">WebRTC:</span>
                        <span class="value">Protected</span>
                    </div>
                    <div class="info-item">
                        <span class="label">Timezone:</span>
                        <span class="value">GMT${getRandomTimezone()}</span>
                    </div>
                    <div class="info-item">
                        <span class="label">Language:</span>
                        <span class="value">${getRandomLanguage()}</span>
                    </div>
                </div>
            </div>
        `;
        
        // Style the browser window
        browserWindow.style.position = 'fixed';
        browserWindow.style.top = '20px';
        browserWindow.style.left = '20px';
        browserWindow.style.width = 'calc(100% - 40px)';
        browserWindow.style.height = 'calc(100% - 40px)';
        browserWindow.style.backgroundColor = 'white';
        browserWindow.style.borderRadius = '8px';
        browserWindow.style.boxShadow = '0 4px 20px rgba(0,0,0,0.2)';
        browserWindow.style.display = 'flex';
        browserWindow.style.flexDirection = 'column';
        browserWindow.style.overflow = 'hidden';
        browserWindow.style.zIndex = '2000';
        
        // Style the browser header
        const browserHeader = browserWindow.querySelector('.browser-header');
        browserHeader.style.display = 'flex';
        browserHeader.style.alignItems = 'center';
        browserHeader.style.padding = '8px 15px';
        browserHeader.style.borderBottom = '1px solid var(--border-color)';
        browserHeader.style.backgroundColor = '#f1f3f5';
        
        // Style window controls
        const windowControls = browserWindow.querySelector('.window-controls');
        windowControls.style.display = 'flex';
        windowControls.style.gap = '6px';
        windowControls.style.marginRight = '15px';
        
        const controls = browserWindow.querySelectorAll('.control');
        controls.forEach(control => {
            control.style.width = '12px';
            control.style.height = '12px';
            control.style.borderRadius = '50%';
            control.style.cursor = 'pointer';
        });
        
        const closeControl = browserWindow.querySelector('.control.close');
        closeControl.style.backgroundColor = '#ff5f56';
        
        const minimizeControl = browserWindow.querySelector('.control.minimize');
        minimizeControl.style.backgroundColor = '#ffbd2e';
        
        const maximizeControl = browserWindow.querySelector('.control.maximize');
        maximizeControl.style.backgroundColor = '#27c93f';
        
        // Style browser tabs
        const browserTabs = browserWindow.querySelector('.browser-tabs');
        browserTabs.style.display = 'flex';
        browserTabs.style.flex = '1';
        browserTabs.style.marginLeft = '10px';
        
        const activeTab = browserWindow.querySelector('.tab.active');
        activeTab.style.padding = '8px 15px';
        activeTab.style.backgroundColor = 'white';
        activeTab.style.borderRadius = '8px 8px 0 0';
        activeTab.style.fontSize = '14px';
        
        const newTab = browserWindow.querySelector('.new-tab');
        newTab.style.padding = '8px 12px';
        newTab.style.cursor = 'pointer';
        
        // Style address bar
        const addressBar = browserWindow.querySelector('.address-bar');
        addressBar.style.display = 'flex';
        addressBar.style.alignItems = 'center';
        addressBar.style.padding = '10px 15px';
        addressBar.style.borderBottom = '1px solid var(--border-color)';
        
        const navigation = browserWindow.querySelector('.navigation');
        navigation.style.display = 'flex';
        navigation.style.gap = '15px';
        navigation.style.marginRight = '15px';
        
        const navButtons = browserWindow.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            btn.style.cursor = 'pointer';
            btn.style.color = 'var(--text-secondary)';
        });
        
        const urlInput = browserWindow.querySelector('.url-input');
        urlInput.style.display = 'flex';
        urlInput.style.alignItems = 'center';
        urlInput.style.flex = '1';
        urlInput.style.backgroundColor = '#f1f3f5';
        urlInput.style.padding = '8px 12px';
        urlInput.style.borderRadius = '20px';
        
        const protocol = browserWindow.querySelector('.protocol');
        protocol.style.color = 'var(--text-secondary)';
        protocol.style.fontSize = '14px';
        
        const urlInputField = browserWindow.querySelector('.url-input input');
        urlInputField.style.flex = '1';
        urlInputField.style.border = 'none';
        urlInputField.style.backgroundColor = 'transparent';
        urlInputField.style.outline = 'none';
        urlInputField.style.fontSize = '14px';
        
        // Style browser content
        const browserContent = browserWindow.querySelector('.browser-content');
        browserContent.style.flex = '1';
        browserContent.style.backgroundColor = 'white';
        browserContent.style.padding = '20px';
        browserContent.style.overflow = 'auto';
        
        // Style browser info display
        const browserInfoDisplay = browserWindow.querySelector('.browser-info-display');
        browserInfoDisplay.style.maxWidth = '600px';
        browserInfoDisplay.style.margin = '0 auto';
        browserInfoDisplay.style.backgroundColor = '#f9f9f9';
        browserInfoDisplay.style.padding = '20px';
        browserInfoDisplay.style.borderRadius = '8px';
        browserInfoDisplay.style.boxShadow = '0 2px 10px rgba(0,0,0,0.05)';
        
        browserInfoDisplay.querySelector('h2').style.marginBottom = '20px';
        browserInfoDisplay.querySelector('h2').style.color = 'var(--primary-color)';
        
        const infoItems = browserWindow.querySelectorAll('.info-item');
        infoItems.forEach(item => {
            item.style.display = 'flex';
            item.style.justifyContent = 'space-between';
            item.style.padding = '10px 0';
            item.style.borderBottom = '1px solid var(--border-color)';
        });
        
        const infoLabels = browserWindow.querySelectorAll('.label');
        infoLabels.forEach(label => {
            label.style.fontWeight = '500';
            label.style.color = 'var(--text-primary)';
        });
        
        const infoValues = browserWindow.querySelectorAll('.value');
        infoValues.forEach(value => {
            value.style.color = 'var(--text-secondary)';
        });
        
        // Add close functionality
        closeControl.addEventListener('click', function() {
            browserWindow.remove();
            
            // Update last used time in the browser card
            const browserCard = Array.from(browsersContainer.querySelectorAll('.browser-card')).find(card => 
                card.querySelector('.browser-info h3').textContent === name
            );
            
            if (browserCard) {
                browserCard.querySelector('.last-used').textContent = 'Last used: Just now';
            }
        });
        
        document.body.appendChild(browserWindow);
    }

    // Helper functions
    function generateRandomIP() {
        return `${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;
    }

    function getRandomTimezone() {
        const timezones = ['-12:00', '-11:00', '-10:00', '-09:00', '-08:00', '-07:00', '-06:00', '-05:00', '-04:00', '-03:00', '-02:00', '-01:00', '+00:00', '+01:00', '+02:00', '+03:00', '+04:00', '+05:00', '+06:00', '+07:00', '+08:00', '+09:00', '+10:00', '+11:00', '+12:00'];
        return timezones[Math.floor(Math.random() * timezones.length)];
    }

    function getRandomLanguage() {
        const languages = ['en-US', 'en-GB', 'fr-FR', 'de-DE', 'es-ES', 'it-IT', 'ja-JP', 'ko-KR', 'pt-BR', 'ru-RU', 'zh-CN', 'nl-NL'];
        return languages[Math.floor(Math.random() * languages.length)];
    }

    // Add event listeners to the existing browser cards
    document.querySelectorAll('.browser-card .launch-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const card = this.closest('.browser-card');
            const name = card.querySelector('.browser-info h3').textContent;
            const type = card.querySelector('.browser-info p').textContent;
            const os = card.querySelector('.fingerprint span').textContent;
            const proxy = card.querySelector('.proxy span').textContent;
            const userAgent = card.querySelector('.user-agent span').textContent;
            
            launchBrowser(name, type, os, proxy, userAgent);
        });
    });

    document.querySelectorAll('.browser-card .browser-actions').forEach(menuBtn => {
        menuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            const card = this.closest('.browser-card');
            const name = card.querySelector('.browser-info h3').textContent;
            showContextMenu(card, name);
        });
    });
}); 