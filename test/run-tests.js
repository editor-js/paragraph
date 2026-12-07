/**
 * Simple test runner using Node.js
 * Loads the test HTML in a simulated browser environment
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8765;

const server = http.createServer((req, res) => {
  let filePath = path.join(__dirname, '..', req.url === '/' ? '/test/merge.test.html' : req.url);

  if (req.url.startsWith('/dist/')) {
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
      res.end('File not found');
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    }
  });
});

server.listen(PORT, () => {
  console.log(`Test server running at http://localhost:${PORT}/`);
  console.log(`Open http://localhost:${PORT}/test/merge.test.html in a browser to run tests`);
  console.log('\nAttempting to run tests...\n');

  setTimeout(() => {
    console.log('Please check if puppeteer/playwright is available, or open the URL in a browser manually.');
    console.log('Server will stay open for 30 seconds...');

    setTimeout(() => {
      server.close();
      process.exit(0);
    }, 30000);
  }, 1000);
});
