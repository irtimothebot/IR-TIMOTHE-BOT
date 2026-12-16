const fs = require("fs-extra");
const config = require("./config");
const FILE = "./database.json";
let db = { users: {}, groups: {} };
if (fs.existsSync(FILE)) {
  try { db = fs.readJsonSync(FILE); } catch (e) { db = { users: {}, groups: {} }; }
}
db.users = db.users || {};
db.groups = db.groups || {};

let saveTimer = null;
function save() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    fs.writeJson(FILE, db, { spaces: 2 }).catch(() => {});
  }, 500);
}
function saveNow() { fs.writeJsonSync(FILE, db, { spaces: 2 }); }

function getUser(number) {
  if (!db.users[number]) {
    db.users[number] = { settings: { ...config.defaults }, mode: "public", saves: [], startedAt: Date.now() };
    save();
  }
  const user = db.users[number];
  user.settings = { ...config.defaults, ...(user.settings || {}) };
  user.mode = user.mode || "public";
  user.saves = user.saves || [];
  return user;
}
function getGroup(groupId) {
  if (!db.groups[groupId]) {
    db.groups[groupId] = {
      settings: { ...config.defaults },
      warns: {},
      stats: { joined: 0, left: 0, kicked: 0, warns: 0, links: 0, spam: 0, badwords: 0, messages: 0 }
    };
    save();
  }
  const group = db.groups[groupId];
  group.settings = { ...config.defaults, ...(group.settings || {}) };
  group.warns = group.warns || {};
  group.stats = { joined: 0, left: 0, kicked: 0, warns: 0, links: 0, spam: 0, badwords: 0, messages: 0, ...(group.stats || {}) };
  return group;
}
module.exports = { db, save, saveNow, getUser, getGroup };
