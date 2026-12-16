const { getGroup } = require("./database");
const { addWarn } = require("./warn");
const BADWORDS = ["con","merde","putain","salope","connard","encule","enculé","batard","bâtard","nique","pute","salaud","fdp","ntm"];
const spamMap = {};
const adminCache = new Map();

async function isGroupAdmin(sock, jid, sender) {
  try {
    let cached = adminCache.get(jid);
    if (!cached || Date.now() - cached.time > 60000) {
      const meta = await sock.groupMetadata(jid);
      const admins = [];
      for (const p of meta.participants) {
        if (!p.admin) continue;
        if (p.id) admins.push(p.id);
        if (p.phoneNumber) admins.push(p.phoneNumber);
        if (p.lid) admins.push(p.lid);
      }
      cached = { time: Date.now(), admins };
      adminCache.set(jid, cached);
    }
    return cached.admins.includes(sender);
  } catch { return false; }
}

function unwrap(m) {
  if (!m) return null;
  const inner = m.ephemeralMessage?.message || m.viewOnceMessage?.message || m.viewOnceMessageV2?.message || m.deviceSentMessage?.message;
  return inner ? unwrap(inner) : m;
}

function isStatusMention(msg) {
  const m = unwrap(msg.message);
  if (!m) return false;
  if (m.groupStatusMentionMessage) return true;
  if (m.statusMentionMessage) return true;
  const ctx = m.extendedTextMessage?.contextInfo;
  if (ctx?.mentionedJid?.includes("status@broadcast")) return true;
  if (ctx?.remoteJid === "status@broadcast") return true;
  return false;
}

async function checkProtections(sock, msg, text, sender, isAdmin) {
  const jid = msg.key.remoteJid;
  if (!jid.endsWith("@g.us") || msg.key.fromMe) return false;
  if (isAdmin || await isGroupAdmin(sock, jid, sender)) return false;
  const group = getGroup(jid);
  const s = group.settings;
  const lower = (text || "").toLowerCase();
  let reason = null;

  if (s.antistatus && isStatusMention(msg)) reason = "Mention de statut interdite";
  else if (s.antichannel && /whatsapp\.com\/channel/i.test(text)) reason = "Chaîne interdite";
  else if (s.antilink && /(https?:\/\/|www\.|chat\.whatsapp\.com|wa\.me\/|t\.me\/)/i.test(text)) { reason = "Lien interdit"; group.stats.links++; }
  else if (s.antistatus && (lower.includes("@status") || lower.includes("status@broadcast"))) reason = "Mention de statut interdite";
  else if (s.antibadword && BADWORDS.some(w => new RegExp(`(^|[^a-zàâäéèêëîïôöùûüç])${w}([^a-zàâäéèêëîïôöùûüç]|$)`, "i").test(lower))) { reason = "Insulte interdite"; group.stats.badwords++; }
  else if (s.antitag && (msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.length || 0) > 5) reason = "Tag de masse interdit";
  else if (s.antispam && !lower.startsWith(".")) {
    const key = jid + sender;
    const now = Date.now();
    spamMap[key] = (spamMap[key] || []).filter(t => now - t < 5000);
    spamMap[key].push(now);
    if (spamMap[key].length >= 5) { reason = "Spam interdit"; group.stats.spam++; spamMap[key] = []; }
  }

  if (!reason) return false;
  console.log("Protection:", reason, "de", sender, "dans", jid);
  await sock.sendMessage(jid, { delete: msg.key })
    .catch(e => console.log("Protection suppression ratée:", e?.message));
  await addWarn(sock, jid, sender, reason, "IR TIMOTHE-BOT");
  return true;
}

module.exports = { checkProtections };
