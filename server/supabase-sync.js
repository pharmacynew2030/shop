const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const BUCKET = 'db-backup';
const FILE = 'db.json';

// نفس مكان server.js بالظبط
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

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
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    // دايماً ننزل من Supabase، حتى لو فيه ملف قديم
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
