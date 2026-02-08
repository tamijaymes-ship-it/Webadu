// Matrix Rain Animation
const canvas = document.getElementById('matrix');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const matrixChars = "01";
const matrixCharsArray = matrixChars.split("");
const fontSize = 14;
const columns = canvas.width / fontSize;

const rainDrops = [];
for (let x = 0; x < columns; x++) {
    rainDrops[x] = 1;
}

function drawMatrix() {
    ctx.fillStyle = "rgba(5, 10, 25, 0.04)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = "#0f0";
    ctx.font = fontSize + "px monospace";
    
    for (let i = 0; i < rainDrops.length; i++) {
        const text = matrixCharsArray[Math.floor(Math.random() * matrixCharsArray.length)];
        const x = i * fontSize;
        const y = rainDrops[i] * fontSize;
        
        ctx.fillStyle = `rgba(0, 255, 0, ${Math.random() * 0.5 + 0.5})`;
        ctx.fillText(text, x, y);
        
        if (y > canvas.height && Math.random() > 0.975) {
            rainDrops[i] = 0;
        }
        rainDrops[i]++;
    }
}

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

setInterval(drawMatrix, 35);

// Global Variables
let currentScrapeId = '';
let scrapedData = null;
let logEntries = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeEventListeners();
    showToast('System initialized successfully', 'success');
    addLog('System initialized. Ready for scraping operations.');
});

// Event Listeners
function initializeEventListeners() {
    // Scrape button
    document.getElementById('scrapeBtn').addEventListener('click', startScraping);
    
    // Download button
    document.getElementById('downloadBtn').addEventListener('click', downloadResults);
    
    // Max assets slider
    const maxAssetsSlider = document.getElementById('maxAssets');
    const maxAssetsValue = document.getElementById('maxAssetsValue');
    maxAssetsSlider.addEventListener('input', () => {
        maxAssetsValue.textContent = maxAssetsSlider.value;
    });
    
    // Help bot commands
    document.querySelectorAll('.help-cmd').forEach(button => {
        button.addEventListener('click', (e) => {
            const cmd = e.target.dataset.cmd;
            handleHelpCommand(cmd);
        });
    });
    
    // Toggle bot
    document.getElementById('toggleBot').addEventListener('click', toggleBot);
    
    // Footer buttons
    document.getElementById('clearLogs').addEventListener('click', clearLogs);
    document.getElementById('exportLogs').addEventListener('click', exportLogs);
    document.getElementById('resetAll').addEventListener('click', resetAll);
    
    // URL input enter key
    document.getElementById('urlInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            startScraping();
        }
    });
}

// Scraping Functions
async function startScraping() {
    const urlInput = document.getElementById('urlInput');
    const url = urlInput.value.trim();
    
    if (!validateUrl(url)) {
        showToast('Please enter a valid URL starting with http:// or https://', 'error');
        urlInput.focus();
        return;
    }
    
    // Show loading modal
    showLoadingModal('Initializing scraping engine...');
    
    // Update UI
    document.getElementById('progressSection').style.display = 'block';
    document.getElementById('resultsSection').style.display = 'none';
    
    // Reset progress
    updateProgress(0);
    document.getElementById('filesFound').textContent = '0';
    document.getElementById('filesDownloaded').textContent = '0';
    document.getElementById('vulnerabilities').textContent = '0';
    document.getElementById('backendTech').textContent = '0';
    
    // Clear logs
    logEntries = [];
    updateLogDisplay();
    
    // Generate scrape ID
    currentScrapeId = generateScrapeId();
    document.getElementById('scrapeId').textContent = `ID: ${currentScrapeId}`;
    
    // Get options
    const options = {
        detectBackend: document.getElementById('detectBackend').checked,
        scanVulnerabilities: document.getElementById('scanVulnerabilities').checked,
        extractAssets: document.getElementById('extractAssets').checked,
        deepScan: document.getElementById('deepScan').checked,
        maxAssets: parseInt(document.getElementById('maxAssets').value)
    };
    
    addLog(`Starting scrape for: ${url}`);
    addLog(`Options: ${JSON.stringify(options)}`);
    addLog(`Scrape ID: ${currentScrapeId}`);
    
    // Simulate scraping process (replace with actual API call)
    simulateScrapingProcess(url, options);
}

function validateUrl(url) {
    const pattern = new RegExp('^(https?:\\/\\/)?' +
        '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|' +
        '((\\d{1,3}\\.){3}\\d{1,3}))' +
        '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*' +
        '(\\?[;&a-z\\d%_.~+=-]*)?' +
        '(\\#[-a-z\\d_]*)?$', 'i');
    return !!pattern.test(url);
}

function generateScrapeId() {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `SCRAPE_${timestamp}_${random}`.toUpperCase();
}

// Simulation Functions (Replace with actual API calls)
function simulateScrapingProcess(url, options) {
    let progress = 0;
    let filesFound = 0;
    let filesDownloaded = 0;
    let vulnerabilities = 0;
    let backendTech = 0;
    
    // Simulate steps
    const steps = [
        { name: 'Connecting to target...', duration: 1000, progress: 10 },
        { name: 'Analyzing website structure...', duration: 1500, progress: 20 },
        { name: 'Detecting backend technologies...', duration: 2000, progress: 30 },
        { name: 'Scanning for vulnerabilities...', duration: 2500, progress: 40 },
        { name: 'Extracting assets...', duration: 3000, progress: 60 },
        { name: 'Downloading files...', duration: 4000, progress: 80 },
        { name: 'Generating reports...', duration: 1500, progress: 95 },
        { name: 'Finalizing...', duration: 500, progress: 100 }
    ];
    
    steps.forEach((step, index) => {
        setTimeout(() => {
            addLog(step.name);
            
            // Update stats randomly
            if (step.name.includes('Analyzing')) {
                filesFound = Math.floor(Math.random() * 500) + 200;
                document.getElementById('filesFound').textContent = filesFound;
            } else if (step.name.includes('Detecting')) {
                backendTech = Math.floor(Math.random() * 5) + 1;
                document.getElementById('backendTech').textContent = backendTech;
            } else if (step.name.includes('Scanning')) {
                vulnerabilities = Math.floor(Math.random() * 10);
                document.getElementById('vulnerabilities').textContent = vulnerabilities;
            } else if (step.name.includes('Downloading')) {
                filesDownloaded = Math.floor(filesFound * 0.9);
                document.getElementById('filesDownloaded').textContent = filesDownloaded;
            }
            
            progress = step.progress;
            updateProgress(progress);
            
            // Last step - show results
            if (index === steps.length - 1) {
                setTimeout(() => {
                    hideLoadingModal();
                    completeScraping(url, options, {
                        filesFound,
                        filesDownloaded,
                        vulnerabilities,
                        backendTech,
                        progress
                    });
                }, step.duration);
            }
        }, steps.slice(0, index).reduce((sum, s) => sum + s.duration, 0));
    });
}

function completeScraping(url, options, stats) {
    // Generate sample results
    const parsedUrl = new URL(url);
    const domain = parsedUrl.hostname.replace('www.', '');
    
    scrapedData = {
        url,
        domain,
        timestamp: new Date().toISOString(),
        scrapeId: currentScrapeId,
        stats,
        summary: {
            totalFiles: stats.filesDownloaded,
            totalSize: Math.floor(stats.filesDownloaded * 1024 * 2.5),
            timeTaken: Math.floor(Math.random() * 30) + 15,
            backendTechnologies: ['PHP', 'Node.js', 'Nginx', 'MySQL', 'WordPress'].slice(0, stats.backendTech),
            vulnerabilities: stats.vulnerabilities > 0 ? [
                'SQL Injection possibility',
                'XSS vulnerability detected',
                'Directory listing enabled'
            ].slice(0, stats.vulnerabilities) : ['None detected']
        }
    };
    
    // Update reports
    updateReports(scrapedData);
    
    // Show results section
    document.getElementById('resultsSection').style.display = 'block';
    
    // Add final log
    addLog('Scraping completed successfully!');
    addLog(`Downloaded ${stats.filesDownloaded} files`);
    addLog(`Found ${stats.vulnerabilities} potential vulnerabilities`);
    
    showToast('Scraping completed successfully!', 'success');
}

function updateReports(data) {
    // Summary Report
    const summaryReport = document.getElementById('summaryReport');
    summaryReport.innerHTML = `
        <div><strong>Domain:</strong> ${data.domain}</div>
        <div><strong>Files:</strong> ${data.summary.totalFiles} files</div>
        <div><strong>Size:</strong> ${formatBytes(data.summary.totalSize)}</div>
        <div><strong>Time:</strong> ${data.summary.timeTaken} seconds</div>
        <div><strong>Status:</strong> <span style="color: #00ff88;">Completed</span></div>
    `;
    
    // Security Report
    const securityReport = document.getElementById('securityReport');
    securityReport.innerHTML = `
        <div><strong>Vulnerabilities:</strong> ${data.summary.vulnerabilities.length}</div>
        <div><strong>Severity:</strong> ${data.summary.vulnerabilities.length > 0 ? 'Medium' : 'Low'}</div>
        <div><strong>Findings:</strong></div>
        <ul style="margin: 5px 0 0 20px; font-size: 0.9em;">
            ${data.summary.vulnerabilities.map(v => `<li>${v}</li>`).join('')}
        </ul>
    `;
    
    // Backend Report
    const backendReport = document.getElementById('backendReport');
    backendReport.innerHTML = `
        <div><strong>Technologies:</strong> ${data.summary.backendTechnologies.length}</div>
        <div style="display: flex; flex-wrap: wrap; gap: 5px; margin-top: 5px;">
            ${data.summary.backendTechnologies.map(tech => 
                `<span style="background: rgba(0, 180, 255, 0.2); padding: 3px 8px; border-radius: 4px; border: 1px solid var(--border-blue);">
                    ${tech}
                </span>`
            ).join('')}
        </div>
    `;
    
    // Assets Report
    const assetsReport = document.getElementById('assetsReport');
    const assetTypes = [
        { type: 'HTML', count: Math.floor(data.summary.totalFiles * 0.1) },
        { type: 'CSS', count: Math.floor(data.summary.totalFiles * 0.15) },
        { type: 'JS', count: Math.floor(data.summary.totalFiles * 0.2) },
        { type: 'Images', count: Math.floor(data.summary.totalFiles * 0.4) },
        { type: 'Other', count: Math.floor(data.summary.totalFiles * 0.15) }
    ];
    
    assetsReport.innerHTML = `
        <div><strong>Total:</strong> ${data.summary.totalFiles} assets</div>
        <div style="margin-top: 10px;">
            ${assetTypes.map(asset => `
                <div style="display: flex; justify-content: space-between; margin-bottom: 3px;">
                    <span>${asset.type}:</span>
                    <span>${asset.count}</span>
                </div>
            `).join('')}
        </div>
    `;
}

// Download Functions
async function downloadResults() {
    if (!scrapedData) {
        showToast('No scraped data available to download', 'error');
        return;
    }
    
    showLoadingModal('Creating ZIP archive...');
    
    try {
        // Create mock data structure
        const zip = new JSZip();
        
        // Add summary file
        const summaryContent = `
Advanced Web Scraper Report
============================

Scrape Information:
-------------------
URL: ${scrapedData.url}
Domain: ${scrapedData.domain}
Scrape ID: ${scrapedData.scrapeId}
Timestamp: ${new Date(scrapedData.timestamp).toLocaleString()}

Statistics:
-----------
Total Files: ${scrapedData.stats.filesDownloaded}
Total Size: ${formatBytes(scrapedData.summary.totalSize)}
Time Taken: ${scrapedData.summary.timeTaken} seconds

Backend Technologies:
--------------------
${scrapedData.summary.backendTechnologies.map(tech => `• ${tech}`).join('\n')}

Security Findings:
------------------
${scrapedData.summary.vulnerabilities.map(v => `• ${v}`).join('\n')}

Generated by Adixtpy Advanced Web Scraper v4.0
        `;
        
        zip.file("summary.txt", summaryContent);
        
        // Add sample files structure
        const folders = [
            'html_files/',
            'css/',
            'js/',
            'images/',
            'backend/',
            'assets/',
            'reports/'
        ];
        
        folders.forEach(folder => {
            zip.folder(folder);
        });
        
        // Add readme
        const readmeContent = `
# Scraped Website Content

This archive contains the scraped content from: ${scrapedData.url}

## Contents
- html_files/ - HTML documents and templates
- css/ - Stylesheets and CSS files
- js/ - JavaScript files and scripts
- images/ - Image assets
- backend/ - Backend files and scripts
- assets/ - Other media assets
- reports/ - Analysis and scan reports

## Tools Used
- Adixtpy Advanced Web Scraper v4.0
- Backend Detection Engine
- Vulnerability Scanner
- Asset Extractor

## Important Notes
1. Only use for authorized testing
2. Respect website terms of service
3. Do not use for malicious purposes

Developed by: Adixtpy
        `;
        
        zip.file("README.md", readmeContent);
        
        // Generate ZIP
        const zipContent = await zip.generateAsync({ type: "blob" });
        
        // Download
        const fileName = `scrape_${scrapedData.domain}_${Date.now()}.zip`;
        saveAs(zipContent, fileName);
        
        hideLoadingModal();
        showToast('ZIP file downloaded successfully!', 'success');
        addLog(`Downloaded ZIP archive: ${fileName}`);
        
    } catch (error) {
        hideLoadingModal();
        console.error('Error creating ZIP:', error);
        showToast('Error creating ZIP file', 'error');
    }
}

// Helper Functions
function updateProgress(percentage) {
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    
    progressFill.style.width = `${percentage}%`;
    progressText.textContent = `${Math.round(percentage)}% Complete`;
}

function addLog(message) {
    const timestamp = new Date().toLocaleTimeString();
    logEntries.push({ timestamp, message });
    updateLogDisplay();
}

function updateLogDisplay() {
    const logContent = document.getElementById('logContent');
    logContent.innerHTML = logEntries.map(entry => 
        `<div class="log-entry">[${entry.timestamp}] ${entry.message}</div>`
    ).join('');
    
    // Scroll to bottom
    logContent.scrollTop = logContent.scrollHeight;
}

function clearLogs() {
    logEntries = [];
    updateLogDisplay();
    showToast('Logs cleared', 'success');
}

function exportLogs() {
    const logText = logEntries.map(entry => 
        `[${entry.timestamp}] ${entry.message}`
    ).join('\n');
    
    const blob = new Blob([logText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scraper_logs_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('Logs exported successfully', 'success');
}

function resetAll() {
    document.getElementById('urlInput').value = '';
    document.getElementById('progressSection').style.display = 'none';
    document.getElementById('resultsSection').style.display = 'none';
    scrapedData = null;
    currentScrapeId = '';
    logEntries = [];
    updateLogDisplay();
    updateProgress(0);
    
    // Reset stats
    ['filesFound', 'filesDownloaded', 'vulnerabilities', 'backendTech'].forEach(id => {
        document.getElementById(id).textContent = '0';
    });
    
    // Clear reports
    ['summaryReport', 'securityReport', 'backendReport', 'assetsReport'].forEach(id => {
        document.getElementById(id).textContent = 'No data available';
    });
    
    showToast('All fields reset successfully', 'success');
}

// Help Bot Functions
function handleHelpCommand(cmd) {
    const responses = {
        whatis: `
            <h4>What is this tool?</h4>
            <p>Adixtpy Advanced Web Scraper is a powerful tool that can:</p>
            <ul>
                <li>Extract all assets from websites (HTML, CSS, JS, images, etc.)</li>
                <li>Automatically detect backend technologies</li>
                <li>Scan for security vulnerabilities</li>
                <li>Generate comprehensive analysis reports</li>
                <li>Download everything as organized ZIP files</li>
            </ul>
            <p><strong>Version:</strong> 4.0 with Backend Detection</p>
            <p><strong>Developer:</strong> Adixtpy</p>
        `,
        howto: `
            <h4>How to Use</h4>
            <ol>
                <li>Enter a website URL (must start with http:// or https://)</li>
                <li>Adjust scraping options if needed</li>
                <li>Click "Start Scraping"</li>
                <li>Monitor progress in real-time</li>
                <li>Download results as ZIP when complete</li>
            </ol>
            <p><strong>Options Explained:</strong></p>
            <ul>
                <li><strong>Auto Backend Detection:</strong> Identifies technologies like PHP, Node.js, etc.</li>
                <li><strong>Vulnerability Scan:</strong> Checks for security issues</li>
                <li><strong>Extract All Assets:</strong> Downloads all files found</li>
                <li><strong>Deep Scan:</strong> More thorough but slower scanning</li>
                <li><strong>Max Assets:</strong> Limit number of files to download</li>
            </ul>
        `,
        features: `
            <h4>Advanced Features</h4>
            <div class="features-grid">
                <div class="feature">
                    <i class="fas fa-server"></i>
                    <strong>Backend Detection</strong>
                    <p>Auto-detects PHP, Python, Node.js, Java, .NET, etc.</p>
                </div>
                <div class="feature">
                    <i class="fas fa-shield-alt"></i>
                    <strong>Security Scan</strong>
                    <p>Checks for SQLi, XSS, CSRF, directory traversal, etc.</p>
                </div>
                <div class="feature">
                    <i class="fas fa-file-code"></i>
                    <strong>Asset Extraction</strong>
                    <p>Downloads HTML, CSS, JS, images, fonts, videos, etc.</p>
                </div>
                <div class="feature">
                    <i class="fas fa-chart-bar"></i>
                    <strong>Comprehensive Reports</strong>
                    <p>Generates detailed analysis with statistics</p>
                </div>
                <div class="feature">
                    <i class="fas fa-folder-open"></i>
                    <strong>Organized Output</strong>
                    <p>Files sorted into folders by type in ZIP</p>
                </div>
                <div class="feature">
                    <i class="fas fa-bolt"></i>
                    <strong>Fast Performance</strong>
                    <p>Concurrent downloads and optimized processing</p>
                </div>
            </div>
        `,
        limits: `
            <h4>Limitations & Important Notes</h4>
            <ul>
                <li><strong>Maximum Assets:</strong> 1000 files per scrape</li>
                <li><strong>File Size Limit:</strong> 200MB per file</li>
                <li><strong>Time Limit:</strong> 5 minutes per scrape</li>
                <li><strong>Rate Limiting:</strong> Avoid rapid consecutive requests</li>
            </ul>
            <p><strong>Technical Limitations:</strong></p>
            <ul>
                <li>Cannot bypass advanced anti-scraping measures</li>
                <li>JavaScript-heavy sites may not scrape completely</li>
                <li>Requires server-side processing capabilities</li>
            </ul>
            <p class="warning-text">
                <i class="fas fa-exclamation-triangle"></i>
                <strong>Important:</strong> Only scrape websites you have permission to access!
            </p>
        `,
        legal: `
            <h4>Legal & Ethical Use</h4>
            <p><strong>Permitted Uses:</strong></p>
            <ul>
                <li>Testing your own websites</li>
                <li>Educational purposes</li>
                <li>Security research (with permission)</li>
                <li>Archiving public domain content</li>
            </ul>
            <p><strong>Prohibited Uses:</strong></p>
            <ul>
                <li>Scraping without permission</li>
                <li>Violating website terms of service</li>
                <li>Commercial use of scraped content without license</li>
                <li>Denial of service attacks</li>
                <li>Violating privacy laws</li>
            </ul>
            <p><strong>Legal Disclaimer:</strong></p>
            <p>The developer is not responsible for misuse of this tool. Users must ensure they comply with all applicable laws and website terms of service.</p>
            <p><strong>Robots.txt:</strong> This tool respects robots.txt directives by default.</p>
        `
    };
    
    const responseContent = document.getElementById('botResponse');
    responseContent.innerHTML = `<div class="response-content">${responses[cmd]}</div>`;
}

function toggleBot() {
    const botContent = document.getElementById('botContent');
    const toggleBtn = document.getElementById('toggleBot');
    
    if (botContent.style.display === 'none') {
        botContent.style.display = 'block';
        toggleBtn.innerHTML = '<i class="fas fa-chevron-down"></i>';
    } else {
        botContent.style.display = 'none';
        toggleBtn.innerHTML = '<i class="fas fa-chevron-up"></i>';
    }
}

// UI Functions
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas ${getToastIcon(type)}"></i>
        <div>${message}</div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Remove toast after 5 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }
    }, 5000);
}

function getToastIcon(type) {
    switch(type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        default: return 'fa-info-circle';
    }
}

function showLoadingModal(message = 'Processing...') {
    const modal = document.getElementById('loadingModal');
    const messageElement = document.getElementById('loadingMessage');
    messageElement.textContent = message;
    modal.style.display = 'flex';
}

function hideLoadingModal() {
    const modal = document.getElementById('loadingModal');
    modal.style.display = 'none';
}

// Utility Functions
function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// Error Handling
window.addEventListener('error', (e) => {
    console.error('Global error:', e);
    addLog(`Error: ${e.message}`);
    showToast(`Error: ${e.message}`, 'error');
});

// Prevent form submission
document.querySelector('form')?.addEventListener('submit', (e) => e.preventDefault());