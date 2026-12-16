const config = require("./config");
const { getGroup, save } = require("./database");

function jidOf(p) {
  if (typeof p === "string") return p;
  return p?.id || p?.jid || p?.phoneNumber || "";
}

async function onParticipants(sock, update) {
  const { id, participants, action } = update;
  const group = getGroup(id);
  let meta;
  try { meta = await sock.groupMetadata(id); } catch (e) { return; }
  const total = meta.participants.length;

  for (const participant of participants || []) {
    const user = jidOf(participant);
    if (!user) continue;
    const num = user.split("@")[0];
    try {
      if (action === "add") {
        group.stats.joined++; save();
        if (!group.settings.welcome) continue;
        await sock.sendMessage(id, {
          text: `╭━━━〔 👋 BIENVENUE 〕━━━╮\n┃ 🦁 IR TIMOTHE-BOT te souhaite\n┃ la bienvenue @${num}\n┃ 👥 Groupe : ${meta.subject}\n┃ 👤 Tu es le membre n° ${total}\n┃ 📜 Pas de liens, pas de spam,\n┃ pas d'insultes, warns = retrait\n╰━━━━━━━━━━━━━━╯\n${config.footer}`,
          mentions: [user]
        });
      }
      if (action === "remove" || action === "leave") {
        group.stats.left++; save();
        if (!group.settings.goodbye) continue;
        await sock.sendMessage(id, {
          text: `╭━━━〔 🚪 AU REVOIR 〕━━━╮\n┃ 👋 @${num} a quitté le groupe\n┃ 👥 Groupe : ${meta.subject}\n┃ 👤 Membres restants : ${total}\n┃ 🦁 IR TIMOTHE-BOT te dit au revoir\n╰━━━━━━━━━━━━━━╯\n${config.footer}`,
          mentions: [user]
        });
      }
      if (action === "promote") {
        await sock.sendMessage(id, { text: `⬆️ @${num} est maintenant admin\n${config.footer}`, mentions: [user] });
      }
      if (action === "demote") {
        await sock.sendMessage(id, { text: `⬇️ @${num} n'est plus admin\n${config.footer}`, mentions: [user] });
      }
    } catch (e) { console.log("Erreur welcome:", e?.message || e); }
  }
}

function rapport(jid, total) {
  const g = getGroup(jid);
  const d = new Date().toLocaleDateString("fr-FR");
  return `╭━━━〔 📊 RAPPORT DU JOUR 〕━━━╮\n┃ 📅 Date : ${d}\n┃ 👥 Membres du groupe : ${total}\n┃ ━━━━━━━━━━━━━━\n┃ 👋 Ont rejoint : ${g.stats.joined}\n┃ 🚪 Sont partis : ${g.stats.left}\n┃ 👢 Retirés par le bot : ${g.stats.kicked}\n┃ ━━━━━━━━━━━━━━\n┃ ⚠️ Warns donnés : ${g.stats.warns}\n┃ 🔗 Liens supprimés : ${g.stats.links}\n┃ 📢 Spams bloqués : ${g.stats.spam}\n┃ 🤬 Insultes supprimées : ${g.stats.badwords}\n┃ ━━━━━━━━━━━━━━\n┃ 💬 Messages du jour : ${g.stats.messages}\n╰━━━━━━━━━━━━━━╯\n${config.footer}`;
}

module.exports = { onParticipants, rapport };
