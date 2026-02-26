const http = require('http');
const fs = require('fs');
const url = require('url');

const PORT = 3002;
const DB_PATH = __dirname + '/../db/db.json';

function readDb() {
  try {
    const content = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(content);
  } catch (e) {
    return {};
  }
}

function parseBody(req, cb) {
  let data = '';
  req.on('data', chunk => data += chunk);
  req.on('end', () => {
    const ct = req.headers['content-type'] || '';
    if (ct.includes('application/json')) {
      try { cb(null, JSON.parse(data)); } catch (e) { cb(e); }
    } else if (ct.includes('application/x-www-form-urlencoded')) {
      const params = new URLSearchParams(data);
      const obj = {};
      for (const [k,v] of params.entries()) obj[k]=v;
      cb(null, obj);
    } else {
      try {
        const mUser = data.match(/username[^\n=:\"']*[:=\"']?([\w@.\-]+)/i);
        const mPass = data.match(/password[^\n=:\"']*[:=\"']?([\w@.\-]+)/i);
        cb(null, { username: mUser && mUser[1], password: mPass && mPass[1] });
      } catch (err) {
        cb(null, {});
      }
    }
  });
}

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  // Enable CORS for local dev
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  if (req.method === 'POST' && parsed.pathname === '/login/token') {
    parseBody(req, (err, body) => {
      if (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Invalid JSON' }));
      }

      const db = readDb();
      const username = (body && body.username) || '';
      const password = (body && body.password) || '';

      // search accounts and users arrays
      const lists = [db.users || [], db.accounts || []];
      let user = null;
      for (const list of lists) {
        user = list.find(u => u.username === username && u.password === password);
        if (user) break;
      }

      if (user) {
        const token = 'dev-token-' + (user.id || Date.now());
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ token, user }));
      } else {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid credentials' }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => console.log(`Auth server listening on http://localhost:${PORT}`));
