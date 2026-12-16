const { getGroup } = require("./database");
const { addWarn } = require("./warn");
const BADWORDS = ["con","merde","putain","salope","connard","encule","batard","nique","pd","pute"];
const spamMap = {};

async function checkProtections(sock, msg, text, sender, isAdmin) {
  const jid = msg.key.remoteJid;
  if (!jid.endsWith("@g.us") || isAdmin || msg.key.fromMe) return false;
  const group = getGroup(jid);
  const s = group.settings;
  const lower = (text || "").toLowerCase();
  let reason = null;

  if (s.antilink && /(https?:\/\/|www\.|chat\.whatsapp\.com)/i.test(text)) { reason = "Lien interdit"; group.stats.links++; }
  else if (s.antichannel && /whatsapp\.com\/channel/i.test(text)) reason = "Chaîne interdite";
  else if (s.antistatus && lower.includes("@status")) reason = "Mention de statut interdite";
  else if (s.antibadword && BADWORDS.some(w => lower.includes(w))) { reason = "Insulte interdite"; group.stats.badwords++; }
  else if (s.antitag && (msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.length || 0) > 5) reason = "Tag de masse interdit";
  else if (s.antispam) {
    const key = jid + sender;
    const now = Date.now();
    spamMap[key] = (spamMap[key] || []).filter(t => now - t < 5000);
    spamMap[key].push(now);
    if (spamMap[key].length >= 5) { reason = "Spam interdit"; group.stats.spam++; }
  }

  if (!reason) return false;
  await sock.sendMessage(jid, { delete: msg.key }).catch(() => {});
  await addWarn(sock, jid, sender, reason, "IR TIMOTHE-BOT");
  return true;
}

module.exports = { checkProtections };
