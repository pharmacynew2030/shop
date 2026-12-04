const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const BUCKET = 'db-backup';
const FILE = 'db.json';

// نلاقي مكان db.json الحقيقي لوحده
function findDbPath() {
  const candidates = [
    path.join(__dirname, '..', 'data', 'db.json'),
    path.join(__dirname, 'db.json'),
    path.join(__dirname, '..', 'db.json'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return candidates[0];
}
const DB_PATH = findDbPath();

function getConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ''), key };
}

function restore() {
  try {
    const cfg = getConfig();
    if (!cfg) return;
    if (fs.existsSync(DB_PATH) && fs.statSync(DB_PATH).size > 10) return;
    const fullUrl = `${cfg.url}/storage/v1/object/${BUCKET}/${FILE}`;
    execSync(`curl -s -f -H "apikey: ${cfg.key}" -H "Authorization: Bearer ${cfg.key}" "${fullUrl}" -o "${DB_PATH}"`, { timeout: 10000 });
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
    const fullUrl = `${cfg.url}/storage/v1/object/${BUCKET}/${FILE}`;
    execSync(`curl -s -X POST -H "apikey: ${cfg.key}" -H "Authorization: Bearer ${cfg.key}" -H "Content-Type: application/json" -H "x-upsert: true" --data-binary "@${DB_PATH}" "${fullUrl}"`, { timeout: 10000 });
    console.log('✅ Backed up to Supabase');
  } catch (e) {
    console.log('⚠️ Backup failed:', e.message);
  }
}

module.exports = { restore, backup, DB_PATH };