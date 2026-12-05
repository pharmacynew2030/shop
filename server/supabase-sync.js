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
  if (!url || !key) { console.log('❌ Missing SUPABASE_URL or KEY'); return null; }
  console.log('🔍 URL host:', url.replace('https://','').split('/')[0]);
  console.log('🔍 Key starts with:', key.slice(0, 10));
  return { url: url.replace(/\/$/, ''), key };
}

function runNodeScript(code) {
  const tmp = path.join('/tmp', 'sync-tmp-' + Date.now() + '.js');
  fs.writeFileSync(tmp, code);
  try {
    const out = execSync(`node "${tmp}"`, { timeout: 15000, encoding: 'utf8' });
    return out;
  } finally { try { fs.unlinkSync(tmp); } catch(e){} }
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
  console.log('RESTORE_STATUS:' + res.statusCode);
  if (res.statusCode !== 200) { res.resume(); process.exit(1); return; }
  const ws = fs.createWriteStream(${JSON.stringify(DB_PATH)});
  res.pipe(ws);
  ws.on('finish', () => process.exit(0));
});
req.on('error', (e) => { console.log('RESTORE_ERROR:' + e.message); process.exit(1); });
req.end();
`;
    const out = runNodeScript(code);
    console.log('✅ Restored db.json from Supabase | ' + out);
  } catch (e) {
    console.log('⚠️ Restore failed: ' + (e.stdout || e.message || '').toString().slice(0, 500));
  }
}

function backup() {
  try {
    const cfg = getConfig();
    if (!cfg) return;
    if (!fs.existsSync(DB_PATH)) { console.log('❌ No db.json file to backup'); return; }
    const code = `
const https = require('https');
const fs = require('fs');
const data = fs.readFileSync(${JSON.stringify(DB_PATH)});
const u = new URL(${JSON.stringify(cfg.url + '/storage/v1/object/' + BUCKET + '/' + FILE)});
const req = https.request(u, { method: 'POST', headers: { apikey: ${JSON.stringify(cfg.key)}, Authorization: 'Bearer ' + ${JSON.stringify(cfg.key)}, 'Content-Type': 'application/json', 'x-upsert': 'true', 'Content-Length': data.length } }, (res) => {
  let body=''; res.on('data',c=>body+=c); res.on('end',()=>{ console.log('BACKUP_STATUS:'+res.statusCode+' BODY:'+body.slice(0,500)); process.exit(res.statusCode < 300 ? 0 : 1); });
});
req.on('error', (e) => { console.log('BACKUP_ERROR:' + e.message); process.exit(1); });
req.write(data);
req.end();
`;
    const out = runNodeScript(code);
    console.log('✅ Backed up to Supabase | ' + out);
  } catch (e) {
    console.log('⚠️ Backup failed: ' + (e.stdout || e.message || '').toString().slice(0, 800));
  }
}

module.exports = { restore, backup, DB_PATH };
