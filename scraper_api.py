#!/usr/bin/env python3
"""
Adixtpy Advanced Web Scraper - Backend API
Version 4.0 with Backend Detection
"""

import os
import sys
import json
import asyncio
import aiohttp
import zipfile
import hashlib
import logging
from datetime import datetime
from urllib.parse import urlparse, urljoin
from typing import Dict, List, Set, Optional
import re
from bs4 import BeautifulSoup
import aiofiles

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

class AdvancedWebScraper:
    """Advanced web scraper with backend detection"""
    
    def __init__(self):
        self.base_dir = "scraped_data"
        self.max_file_size = 200 * 1024 * 1024  # 200MB
        self.max_assets = 500
        self.concurrent_downloads = 10
        
        # Backend patterns
        self.backend_patterns = {
            'php': ['.php', 'wp-content', 'wp-includes', 'wp-admin'],
            'nodejs': ['package.json', 'node_modules'],
            'python': ['.py', 'requirements.txt', 'wsgi.py'],
            'ruby': ['.rb', 'Gemfile', 'config.ru'],
            'java': ['.jsp', '.jar', 'WEB-INF'],
            'aspnet': ['.aspx', '.ashx', 'web.config'],
            'wordpress': ['wp-json', 'xmlrpc.php'],
            'django': ['/static/', '/media/', 'settings.py'],
            'laravel': ['/storage/', '/app/', 'artisan'],
            'flask': ['app.py', '/static/', '/templates/']
        }
        
        # File type folders
        self.folders = {
            '.html': 'html_files',
            '.htm': 'html_files',
            '.php': 'backend/php',
            '.js': 'js',
            '.css': 'css',
            '.scss': 'css',
            '.json': 'data/json',
            '.xml': 'data/xml',
            '.py': 'backend/python',
            '.rb': 'backend/ruby',
            '.java': 'backend/java',
            '.c': 'backend/c',
            '.cpp': 'backend/cpp',
            '.cs': 'backend/csharp',
            '.env': 'backend/config',
            '.config': 'backend/config',
            '.yml': 'backend/config',
            '.yaml': 'backend/config',
            '.sql': 'backend/database',
            '.jpg': 'images',
            '.jpeg': 'images',
            '.png': 'images',
            '.gif': 'images',
            '.svg': 'images',
            '.webp': 'images',
            '.ico': 'images',
            '.mp4': 'media',
            '.mp3': 'media',
            '.wav': 'media',
            '.pdf': 'documents',
            '.doc': 'documents',
            '.docx': 'documents',
            '.xls': 'documents',
            '.xlsx': 'documents',
            '.zip': 'archives',
            '.rar': 'archives',
            '.tar': 'archives',
            '.gz': 'archives',
            '.woff': 'fonts',
            '.woff2': 'fonts',
            '.ttf': 'fonts',
            '.otf': 'fonts',
            '.eot': 'fonts'
        }
        
        # Headers for requests
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate',
            'DNT': '1',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1'
        }
        
    async def scrape_website(self, url: str, options: Dict = None) -> Dict:
        """Main scraping function"""
        if options is None:
            options = {}
        
        start_time = datetime.now()
        scrape_id = hashlib.md5(f"{url}{start_time}".encode()).hexdigest()[:10]
        
        logger.info(f"Starting scrape {scrape_id} for {url}")
        
        # Validate URL
        if not url.startswith(('http://', 'https://')):
            return {"error": "URL must start with http:// or https://"}
        
        try:
            # Create directory for this scrape
            parsed_url = urlparse(url)
            domain = re.sub(r'[^\w\-]', '_', parsed_url.netloc.replace('www.', ''))
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            scrape_dir = os.path.join(self.base_dir, f"{domain}_{timestamp}_{scrape_id}")
            os.makedirs(scrape_dir, exist_ok=True)
            
            # Initialize results
            results = {
                'scrape_id': scrape_id,
                'url': url,
                'domain': domain,
                'start_time': start_time.isoformat(),
                'status': 'processing',
                'assets_found': 0,
                'assets_downloaded': 0,
                'total_size': 0,
                'backend_technologies': [],
                'vulnerabilities': [],
                'errors': []
            }
            
            # Fetch main page
            async with aiohttp.ClientSession() as session:
                # Get main page
                html_content, status = await self.fetch_url(session, url)
                
                if status != 200:
                    results['status'] = 'failed'
                    results['error'] = f"Failed to fetch main page: HTTP {status}"
                    return results
                
                # Save main HTML
                html_path = os.path.join(scrape_dir, 'index.html')
                await self.save_file(html_path, html_content)
                
                # Parse HTML
                soup = BeautifulSoup(html_content, 'html.parser')
                
                # Detect backend technologies
                backend_tech = self.detect_backend_technology(url, soup, html_content)
                results['backend_technologies'] = backend_tech
                
                # Extract assets
                assets = await self.extract_assets(session, url, soup)
                results['assets_found'] = len(assets)
                
                # Download assets
                downloaded_assets = await self.download_assets(session, assets, scrape_dir)
                results['assets_downloaded'] = len(downloaded_assets)
                results['total_size'] = sum(asset.get('size', 0) for asset in downloaded_assets)
                
                # Scan for vulnerabilities
                if options.get('scan_vulnerabilities', True):
                    vulnerabilities = await self.scan_vulnerabilities(session, url, soup)
                    results['vulnerabilities'] = vulnerabilities
                
                # Create metadata file
                metadata = {
                    'scrape_id': scrape_id,
                    'url': url,
                    'domain': domain,
                    'timestamp': timestamp,
                    'backend_technologies': backend_tech,
                    'assets_found': len(assets),
                    'assets_downloaded': len(downloaded_assets),
                    'total_size': results['total_size'],
                    'vulnerabilities': results['vulnerabilities'],
                    'options_used': options
                }
                
                metadata_path = os.path.join(scrape_dir, 'metadata.json')
                with open(metadata_path, 'w') as f:
                    json.dump(metadata, f, indent=2)
                
                # Create ZIP file
                zip_path = os.path.join(self.base_dir, f"{domain}_{timestamp}.zip")
                await self.create_zip(scrape_dir, zip_path)
                
                # Clean up directory
                await self.cleanup_directory(scrape_dir)
                
                # Update results
                results['status'] = 'completed'
                results['end_time'] = datetime.now().isoformat()
                results['time_taken'] = (datetime.now() - start_time).total_seconds()
                results['zip_path'] = zip_path
                results['metadata'] = metadata
                
                logger.info(f"Scrape {scrape_id} completed successfully")
                return results
                
        except Exception as e:
            logger.error(f"Error in scrape_website: {e}")
            return {
                'scrape_id': scrape_id,
                'status': 'failed',
                'error': str(e),
                'url': url
            }
    
    async def fetch_url(self, session: aiohttp.ClientSession, url: str) -> tuple:
        """Fetch URL content"""
        try:
            async with session.get(url, headers=self.headers, ssl=False) as response:
                content = await response.read()
                return content, response.status
        except Exception as e:
            logger.error(f"Error fetching {url}: {e}")
            return None, 0
    
    def detect_backend_technology(self, url: str, soup: BeautifulSoup, content: bytes) -> List[str]:
        """Detect backend technologies"""
        detected = []
        content_str = content.decode('utf-8', errors='ignore').lower()
        url_lower = url.lower()
        
        for tech, patterns in self.backend_patterns.items():
            for pattern in patterns:
                if pattern in content_str or pattern in url_lower:
                    detected.append(tech)
                    break
        
        # Check for specific tags
        if soup.find('meta', attrs={'name': 'generator'}):
            generator = soup.find('meta', attrs={'name': 'generator'}).get('content', '').lower()
            if 'wordpress' in generator:
                detected.append('wordpress')
            elif 'drupal' in generator:
                detected.append('drupal')
            elif 'joomla' in generator:
                detected.append('joomla')
        
        return list(set(detected))
    
    async def extract_assets(self, session: aiohttp.ClientSession, base_url: str, soup: BeautifulSoup) -> Set[str]:
        """Extract asset URLs from HTML"""
        assets = set()
        
        # Find all asset tags
        asset_tags = [
            ('script', 'src'),
            ('link', 'href'),
            ('img', 'src'),
            ('source', 'src'),
            ('video', 'src'),
            ('audio', 'src'),
            ('iframe', 'src'),
            ('embed', 'src'),
            ('object', 'data'),
            ('a', 'href'),
            ('form', 'action'),
            ('meta', 'content')
        ]
        
        for tag, attr in asset_tags:
            for element in soup.find_all(tag):
                url = element.get(attr)
                if url and not url.startswith(('data:', 'javascript:', 'mailto:', 'tel:', '#')):
                    full_url = urljoin(base_url, url)
                    if full_url.startswith('//'):
                        full_url = 'https:' + full_url
                    assets.add(full_url)
        
        # Extract from CSS
        for style in soup.find_all('style'):
            if style.string:
                css_urls = self.extract_css_urls(style.string, base_url)
                assets.update(css_urls)
        
        # Limit number of assets
        return set(list(assets)[:self.max_assets])
    
    def extract_css_urls(self, css_content: str, base_url: str) -> List[str]:
        """Extract URLs from CSS content"""
        urls = []
        url_patterns = re.findall(r'url\([\'"]?(.*?)[\'"]?\)', css_content)
        
        for url in url_patterns:
            if not url.startswith(('data:', '#')):
                full_url = urljoin(base_url, url)
                urls.append(full_url)
        
        return urls
    
    async def download_assets(self, session: aiohttp.ClientSession, assets: Set[str], base_dir: str) -> List[Dict]:
        """Download all assets"""
        downloaded = []
        semaphore = asyncio.Semaphore(self.concurrent_downloads)
        
        async def download_asset(asset_url: str):
            async with semaphore:
                try:
                    content, status = await self.fetch_url(session, asset_url)
                    
                    if content and len(content) < self.max_file_size:
                        # Determine file type and folder
                        file_ext = self.get_file_extension(asset_url)
                        folder_name = self.folders.get(file_ext, 'other')
                        
                        # Create folder if needed
                        folder_path = os.path.join(base_dir, folder_name)
                        os.makedirs(folder_path, exist_ok=True)
                        
                        # Generate filename
                        filename = self.sanitize_filename(asset_url)
                        if not filename:
                            filename = f"asset_{hashlib.md5(asset_url.encode()).hexdigest()[:8]}{file_ext}"
                        
                        # Save file
                        file_path = os.path.join(folder_path, filename)
                        await self.save_file(file_path, content)
                        
                        downloaded.append({
                            'url': asset_url,
                            'path': file_path,
                            'size': len(content),
                            'extension': file_ext,
                            'folder': folder_name
                        })
                        
                        return True
                    
                except Exception as e:
                    logger.warning(f"Failed to download {asset_url}: {e}")
                
                return False
        
        # Create download tasks
        tasks = [download_asset(url) for url in assets]
        results = await asyncio.gather(*tasks)
        
        logger.info(f"Downloaded {sum(results)}/{len(assets)} assets")
        return downloaded
    
    async def scan_vulnerabilities(self, session: aiohttp.ClientSession, url: str, soup: BeautifulSoup) -> List[str]:
        """Scan for common vulnerabilities"""
        vulnerabilities = []
        
        # Check for exposed directories
        test_paths = [
            '/admin/', '/administrator/', '/wp-admin/', '/phpmyadmin/',
            '/server-status', '/.git/', '/.env', '/config.php',
            '/wp-config.php', '/debug.php', '/test.php'
        ]
        
        for path in test_paths:
            test_url = urljoin(url, path)
            try:
                async with session.get(test_url, headers=self.headers, ssl=False) as response:
                    if response.status in [200, 403, 401]:
                        vulnerabilities.append(f"Exposed path: {path} (HTTP {response.status})")
            except:
                pass
        
        # Check forms for potential issues
        forms = soup.find_all('form')
        for form in forms:
            action = form.get('action', '')
            method = form.get('method', 'get').lower()
            
            # Look for potential SQL injection points
            inputs = form.find_all('input')
            for input_field in inputs:
                if input_field.get('type') == 'text':
                    vulnerabilities.append(f"Text input in form: {action}")
                    break
        
        return vulnerabilities
    
    def get_file_extension(self, url: str) -> str:
        """Get file extension from URL"""
        parsed = urlparse(url)
        path = parsed.path
        ext = os.path.splitext(path)[1].lower()
        return ext if ext else '.bin'
    
    def sanitize_filename(self, url: str) -> str:
        """Sanitize filename"""
        from urllib.parse import unquote
        import re
        
        # Extract filename from URL
        parsed = urlparse(url)
        path = unquote(parsed.path)
        filename = os.path.basename(path)
        
        if not filename or filename == '/':
            return ''
        
        # Remove invalid characters
        filename = re.sub(r'[<>:"/\\|?*]', '_', filename)
        filename = re.sub(r'\s+', '_', filename)
        filename = filename.strip('._')
        
        # Truncate if too long
        if len(filename) > 150:
            name, ext = os.path.splitext(filename)
            filename = name[:100] + "_" + hashlib.md5(name.encode()).hexdigest()[:8] + ext
        
        return filename
    
    async def save_file(self, path: str, content: bytes):
        """Save file content"""
        async with aiofiles.open(path, 'wb') as f:
            await f.write(content)
    
    async def create_zip(self, source_dir: str, output_path: str):
        """Create ZIP archive of scraped data"""
        with zipfile.ZipFile(output_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
            for root, dirs, files in os.walk(source_dir):
                for file in files:
                    file_path = os.path.join(root, file)
                    arcname = os.path.relpath(file_path, source_dir)
                    zipf.write(file_path, arcname)
        
        logger.info(f"Created ZIP: {output_path}")
    
    async def cleanup_directory(self, directory: str):
        """Clean up temporary directory"""
        import shutil
        try:
            shutil.rmtree(directory)
            logger.info(f"Cleaned up directory: {directory}")
        except Exception as e:
            logger.warning(f"Failed to clean up directory {directory}: {e}")

# Flask API for web interface
from flask import Flask, request, jsonify, send_file, render_template_string
from flask_cors import CORS
import uuid

app = Flask(__name__)
CORS(app)

# Initialize scraper
scraper = AdvancedWebScraper()

# Store active scrapes
active_scrapes = {}

@app.route('/')
def index():
    """Serve the main page"""
    return render_template_string(open('index.html').read())

@app.route('/api/scrape', methods=['POST'])
async def start_scrape():
    """Start a new scraping job"""
    data = request.json
    url = data.get('url')
    options = data.get('options', {})
    
    if not url:
        return jsonify({'error': 'URL is required'}), 400
    
    # Generate job ID
    job_id = str(uuid.uuid4())
    
    # Start scraping in background
    async def scrape_wrapper():
        try:
            result = await scraper.scrape_website(url, options)
            active_scrapes[job_id] = result
        except Exception as e:
            active_scrapes[job_id] = {'error': str(e), 'status': 'failed'}
    
    asyncio.create_task(scrape_wrapper())
    
    active_scrapes[job_id] = {'status': 'processing', 'url': url}
    
    return jsonify({'job_id': job_id, 'status': 'started'})

@app.route('/api/status/<job_id>')
def get_status(job_id):
    """Get scraping job status"""
    if job_id not in active_scrapes:
        return jsonify({'error': 'Job not found'}), 404
    
    return jsonify(active_scrapes[job_id])

@app.route('/api/download/<job_id>')
def download_results(job_id):
    """Download scraped results"""
    if job_id not in active_scrapes:
        return jsonify({'error': 'Job not found'}), 404
    
    result = active_scrapes[job_id]
    
    if result.get('status') != 'completed':
        return jsonify({'error': 'Job not completed'}), 400
    
    zip_path = result.get('zip_path')
    if not zip_path or not os.path.exists(zip_path):
        return jsonify({'error': 'ZIP file not found'}), 404
    
    domain = result.get('domain', 'website')
    filename = f"{domain}_scraped_{job_id[:8]}.zip"
    
    return send_file(zip_path, as_attachment=True, download_name=filename)

@app.route('/api/stats')
def get_stats():
    """Get scraping statistics"""
    total_jobs = len(active_scrapes)
    completed = sum(1 for job in active_scrapes.values() if job.get('status') == 'completed')
    failed = sum(1 for job in active_scrapes.values() if job.get('status') == 'failed')
    
    return jsonify({
        'total_jobs': total_jobs,
        'completed': completed,
        'failed': failed,
        'processing': total_jobs - completed - failed,
        'version': '4.0',
        'developer': 'Adixtpy'
    })

@app.route('/api/cleanup', methods=['POST'])
def cleanup_old_files():
    """Clean up old scraped files"""
    import time
    import glob
    
    cutoff_time = time.time() - (24 * 3600)  # 24 hours ago
    
    zip_files = glob.glob(os.path.join(scraper.base_dir, "*.zip"))
    deleted_count = 0
    
    for zip_file in zip_files:
        if os.path.getctime(zip_file) < cutoff_time:
            try:
                os.remove(zip_file)
                deleted_count += 1
            except:
                pass
    
    return jsonify({
        'deleted_files': deleted_count,
        'message': f'Cleaned up {deleted_count} old files'
    })

if __name__ == '__main__':
    # Create base directory
    os.makedirs(scraper.base_dir, exist_ok=True)
    
    print("""
    ╔═══════════════════════════════════════════════════╗
    ║   Adixtpy Advanced Web Scraper - Version 4.0     ║
    ║         Backend Detection & Analysis              ║
    ║               Developed by Adixtpy                ║
    ╚═══════════════════════════════════════════════════╝
    
    Starting server on http://localhost:5000
    """)
    
    app.run(host='0.0.0.0', port=5000, debug=True)