const puppeteer = require('puppeteer');
const fs = require('fs');

class Automator {
    constructor() {
        this.browser = null;
    }

    async launchBrowser() {
        if (!this.browser) {
            const chromePaths = [
                'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
                'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
                'C:\\Users\\' + (process.env.USERNAME || '20127') + '\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe'
            ];

            let executablePath = null;
            for (const p of chromePaths) {
                if (fs.existsSync(p)) {
                    executablePath = p;
                    break;
                }
            }

            console.log('Using browser executable:', executablePath || 'Puppeteer Bundled Chromium');

            this.browser = await puppeteer.launch({
                headless: false,
                defaultViewport: null,
                executablePath: executablePath || undefined, // Use system chrome if found
                args: ['--start-maximized'] // '--user-data-dir=./chrome-data' could preserve session but risks locks
            });
        }
        return this.browser;
    }

    async fillForm(page, url, data) {
        try {
            console.log(`Navigating to ${url}...`);
            await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });

            // Helper to type into inputs
            const typeInput = async (selector, value) => {
                const input = await page.$(selector);
                if (input) {
                    await input.click({ clickCount: 3 }); // Select all to clear
                    await input.type(value);
                    console.log(`Filled ${selector}`);
                } else {
                    console.log(`Input not found: ${selector}`);
                }
            };

            // Tally.so Selectors based on provided snippet
            // Note: aria-label often includes the newline character in Tally
            // We use attribute selectors with 'contains' logic via CSS selector is tricky for contains text, 
            // so we use simple attribute selectors or XPath if needed. 
            // Ideally standard aria-label matches.

            // Name
            // Try multiple strategies because Tally IDs change
            const nameSelectors = [
                'input[aria-label^="Full Name"]',
                'input[placeholder="Full Name"]',
                'input[type="text"]' // risky if generic, but usually first
            ];

            for (const sel of nameSelectors) {
                if (await page.$(sel)) {
                    await typeInput(sel, data.name);
                    break;
                }
            }

            // Phone
            const phoneSelectors = [
                'input[aria-label^="Phone"]',
                'input[placeholder="Phone"]'
            ];
            for (const sel of phoneSelectors) {
                if (await page.$(sel)) {
                    await typeInput(sel, data.phone);
                    break;
                }
            }

            // Email
            const emailSelectors = [
                'input[aria-label^="Email"]',
                'input[placeholder="Email"]',
                'input[type="email"]'
            ];
            for (const sel of emailSelectors) {
                if (await page.$(sel)) {
                    await typeInput(sel, data.email);
                    break;
                }
            }

            // CV Upload
            if (data.cvPath && fs.existsSync(data.cvPath)) {
                const fileInput = await page.$('input[type="file"]');
                if (fileInput) {
                    await fileInput.uploadFile(data.cvPath);
                    console.log('CV Uploaded');
                    // Wait for upload? Tally usually shows a progress bar or success
                    await new Promise(r => setTimeout(r, 2000));
                } else {
                    console.log('File input not found');
                }
            } else {
                console.log('CV Path invalid or not provided:', data.cvPath);
            }

        } catch (error) {
            console.error(`Error filling form at ${url}:`, error);
        }
    }

    async runBulk(links, data) {
        const browser = await this.launchBrowser();
        // Open max 5 tabs at a time to avoid crashing
        const chunkSize = 5;
        for (let i = 0; i < links.length; i += chunkSize) {
            const chunk = links.slice(i, i + chunkSize);
            await Promise.all(chunk.map(async (link) => {
                const page = await browser.newPage();
                await this.fillForm(page, link, data);
                // We DO NOT close the page, so user can review and submit
            }));
            // Small pause between chunks
            await new Promise(r => setTimeout(r, 1000));
        }
    }

    async openSingle(link, data) {
        const browser = await this.launchBrowser();
        const page = await browser.newPage();
        await this.fillForm(page, link, data);
        return page;
    }
}

module.exports = new Automator();
