const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const BUCKET = 'db-backup';
const FILE = 'db.json';

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function getConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ''), key };
}

// بنشغل سكربت node صغير بدل curl، عشان Render مفيهوش curl
function runNodeScript(code) {
  const tmp = path.join('/tmp', 'sync-tmp-' + Date.now() + '.js');
  fs.writeFileSync(tmp, code);
  try {
    execSync(`node "${tmp}"`, { timeout: 15000, stdio: 'ignore' });
  } finally {
    try { fs.unlinkSync(tmp); } catch (e) {}
  }
}

function restore() {
  try {
    const cfg = getConfig();
    if (!cfg) return;
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const code = `
const https = require('https');
const fs = require('fs');
const u = new URL(${JSON.stringify(cfg.url + '/storage/v1/object/' + BUCKET + '/' + FILE)});
const req = https.request(u, { headers: { apikey: ${JSON.stringify(cfg.key)}, Authorization: 'Bearer ' + ${JSON.stringify(cfg.key)} } }, (res) => {
  if (res.statusCode !== 200) { process.exit(1); return; }
  const ws = fs.createWriteStream(${JSON.stringify(DB_PATH)});
  res.pipe(ws);
  ws.on('finish', () => process.exit(0));
});
req.on('error', () => process.exit(1));
req.end();
`;
    runNodeScript(code);
    console.log('✅ Restored db.json from Supabase');
  } catch (e) {
    console.log('⚠️ No backup yet, using local db.json');
  }
}

function backup() {
  try {
    const cfg = getConfig();
    if (!cfg) return;
    if (!fs.existsSync(DB_PATH)) return;
    const code = `
const https = require('https');
const fs = require('fs');
const data = fs.readFileSync(${JSON.stringify(DB_PATH)});
const u = new URL(${JSON.stringify(cfg.url + '/storage/v1/object/' + BUCKET + '/' + FILE)});
const req = https.request(u, { method: 'POST', headers: { apikey: ${JSON.stringify(cfg.key)}, Authorization: 'Bearer ' + ${JSON.stringify(cfg.key)}, 'Content-Type': 'application/json', 'x-upsert': 'true', 'Content-Length': data.length } }, (res) => { process.exit(res.statusCode < 300 ? 0 : 1); });
req.on('error', () => process.exit(1));
req.write(data);
req.end();
`;
    runNodeScript(code);
    console.log('✅ Backed up to Supabase');
  } catch (e) {
    console.log('⚠️ Backup failed');
  }
}

module.exports = { restore, backup, DB_PATH };
