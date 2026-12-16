const fs = require("fs-extra");
const config = require("./config");
const FILE = "./database.json";
let db = { users: {}, groups: {} };
if (fs.existsSync(FILE)) {
  try { db = fs.readJsonSync(FILE); } catch (e) { db = { users: {}, groups: {} }; }
}
function save() { fs.writeJsonSync(FILE, db, { spaces: 2 }); }
function getUser(number) {
  if (!db.users[number]) {
    db.users[number] = {
      settings: { ...config.defaults },
      mode: "public",
      saves: [],
      startedAt: Date.now()
    };
    save();
  }
  return db.users[number];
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
  return db.groups[groupId];
}
module.exports = { db, save, getUser, getGroup };
