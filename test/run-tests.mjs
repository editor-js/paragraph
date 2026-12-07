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

      if (req.url === '/' || req.url === '/test/merge.test.html') {
        filePath = path.join(__dirname, 'merge.test.html');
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

async function runTests() {
  console.log('Starting test runner...\n');

  const server = await startServer();

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    executablePath: '/usr/local/bin/chrome'
  });

  const page = await browser.newPage();

  page.on('console', (msg) => {
    const text = msg.text();
    if (text.includes('✓') || text.includes('✗') || text.includes('test')) {
      console.log(text);
    }
  });

  page.on('pageerror', (error) => {
    console.error('Page error:', error.message);
  });

  try {
    await page.goto(`http://localhost:${PORT}/test/merge.test.html`, {
      waitUntil: 'networkidle0',
      timeout: 10000
    });

    await page.waitForSelector('#summary', { timeout: 5000 });

    const results = await page.evaluate(() => {
      const summary = document.getElementById('summary').textContent;
      const resultsDiv = document.getElementById('results');
      const tests = Array.from(resultsDiv.children).map(child => ({
        passed: child.className.includes('pass'),
        text: child.textContent
      }));

      return { summary, tests };
    });

    console.log('\n' + '='.repeat(60));
    console.log('TEST RESULTS');
    console.log('='.repeat(60) + '\n');

    results.tests.forEach((test, index) => {
      const status = test.passed ? '✓' : '✗';
      const color = test.passed ? '\x1b[32m' : '\x1b[31m';
      console.log(`${color}${status}\x1b[0m ${test.text.split('\n')[0]}`);
    });

    console.log('\n' + '='.repeat(60));
    console.log(results.summary.trim().replace(/\s+/g, ' '));
    console.log('='.repeat(60) + '\n');

    const failedTests = results.tests.filter(t => !t.passed);
    const exitCode = failedTests.length > 0 ? 1 : 0;

    await browser.close();
    server.close();

    process.exit(exitCode);
  } catch (error) {
    console.error('Error running tests:', error);
    await browser.close();
    server.close();
    process.exit(1);
  }
}

runTests();
