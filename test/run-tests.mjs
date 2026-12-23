/**
 * Test runner using Puppeteer
 */
import puppeteer from 'puppeteer';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 8765;

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let filePath;

      if (req.url === '/' || req.url === '/test/' || req.url === '/test') {
        filePath = path.join(__dirname, 'merge.test.html');
      } else if (req.url.startsWith('/test/')) {
        filePath = path.join(__dirname, req.url.slice('/test/'.length));
      } else {
        filePath = path.join(__dirname, '..', req.url);
      }

      const extname = path.extname(filePath);
      const contentType = {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.mjs': 'text/javascript',
        '.css': 'text/css',
      }[extname] || 'text/plain';

      fs.readFile(filePath, (err, content) => {
        if (err) {
          res.writeHead(404);
          res.end('File not found: ' + req.url);
        } else {
          res.writeHead(200, { 'Content-Type': contentType });
          res.end(content);
        }
      });
    });

    server.listen(PORT, () => {
      console.log(`Test server running at http://localhost:${PORT}/`);
      resolve(server);
    });
  });
}

/**
 * Discover HTML test pages under test/
 *
 * @returns {string[]}
 */
function listTestPages() {
  return fs.readdirSync(__dirname)
    .filter((name) => name.endsWith('.test.html'))
    .sort();
}

/**
 * Run one test HTML page and return pass/fail details
 *
 * @param {import('puppeteer').Browser} browser
 * @param {string} pageName
 */
async function runTestPage(browser, pageName) {
  const page = await browser.newPage();

  page.on('console', (msg) => {
    const text = msg.text();
    if (text.includes('✓') || text.includes('✗') || text.includes('test')) {
      console.log(`[${pageName}] ${text}`);
    }
  });

  page.on('pageerror', (error) => {
    console.error(`[${pageName}] Page error:`, error.message);
  });

  try {
    await page.goto(`http://localhost:${PORT}/test/${pageName}`, {
      waitUntil: 'networkidle0',
      timeout: 10000
    });

    await page.waitForFunction(() => {
      const summary = document.getElementById('summary');
      return summary && summary.textContent.includes('Total Tests:');
    }, { timeout: 5000 });

    const results = await page.evaluate(() => {
      const summary = document.getElementById('summary').textContent;
      const resultsDiv = document.getElementById('results');
      const tests = Array.from(resultsDiv.children).map(child => ({
        passed: child.className.includes('pass'),
        text: child.textContent
      }));

      return { summary, tests };
    });

    return results;
  } finally {
    await page.close();
  }
}

async function runTests() {
  console.log('Starting test runner...\n');

  const server = await startServer();
  const testPages = listTestPages();

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  let failedCount = 0;

  try {
    for (const pageName of testPages) {
      console.log('\n' + '='.repeat(60));
      console.log(`SUITE: ${pageName}`);
      console.log('='.repeat(60) + '\n');

      const results = await runTestPage(browser, pageName);

      results.tests.forEach((test) => {
        const status = test.passed ? '✓' : '✗';
        const color = test.passed ? '\x1b[32m' : '\x1b[31m';
        console.log(`${color}${status}\x1b[0m ${test.text.split('\n')[0]}`);
      });

      console.log('\n' + results.summary.trim().replace(/\s+/g, ' '));

      failedCount += results.tests.filter((t) => !t.passed).length;
    }

    console.log('\n' + '='.repeat(60));
    if (failedCount === 0) {
      console.log('✓ All test suites passed!');
    } else {
      console.error(`✗ ${failedCount} test(s) failed`);
    }
    console.log('='.repeat(60) + '\n');

    await browser.close();
    server.close();

    process.exit(failedCount > 0 ? 1 : 0);
  } catch (error) {
    console.error('Error running tests:', error);
    await browser.close();
    server.close();
    process.exit(1);
  }
}

runTests();
