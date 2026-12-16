const config = require("./config");
const { menu } = require("./menu");
const { getUser, getGroup, save } = require("./database");
const { INFO, toggle } = require("./toggles");
const { addWarn, listWarn } = require("./warn");
const { rapport } = require("./welcome");
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const startTime = Date.now();

function runtime() {
  const s = Math.floor((Date.now() - startTime) / 1000);
  return `${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m ${s%60}s`;
}

function unwrap(m) {
  if (!m) return null;
  return m.viewOnceMessage?.message
    || m.viewOnceMessageV2?.message
    || m.viewOnceMessageV2Extension?.message
    || m.ephemeralMessage?.message
    || m;
}

async function handle(sock, msg, text, sender, ownerNumber) {
  const jid = msg.key.remoteJid;
  const isGroup = jid.endsWith("@g.us");
  const user = getUser(ownerNumber);
  const group = isGroup ? getGroup(jid) : null;
  const settings = isGroup ? group.settings : user.settings;
  if (!text.startsWith(config.prefix)) return;
  const args = text.slice(1).trim().split(/\s+/);
  const cmd = (args.shift() || "").toLowerCase();
  const arg = (args[0] || "").toLowerCase();
  const reply = (t, mentions) => sock.sendMessage(jid, { text: t, mentions }, { quoted: msg });
  const ctx = msg.message?.extendedTextMessage?.contextInfo;
  const mentioned = ctx?.mentionedJid?.[0];
  const quotedSender = ctx?.participant;
  const target = mentioned || quotedSender;

  if (INFO[cmd]) return reply(toggle(settings, cmd, arg));
  if (cmd === "menu" || cmd === "allmenu" || cmd === "help") return reply(menu());
  if (cmd === "ping") return reply(`╭━━━〔 🏓 PING 〕━━━╮\n┃ ⚡ Vitesse : ${Date.now() - (msg.messageTimestamp * 1000)} ms\n┃ 🦁 IR TIMOTHE-BOT en ligne\n╰━━━━━━━━━━━━━━╯\n${config.footer}`);
  if (cmd === "runtime") return reply(`╭━━━〔 ⏱️ RUNTIME 〕━━━╮\n┃ En ligne depuis : ${runtime()}\n╰━━━━━━━━━━━━━━╯\n${config.footer}`);
  if (cmd === "owner") return reply(`╭━━━〔 👑 OWNER 〕━━━╮\n┃ 👑 Créateur : Timothée\n┃ 🦁 IR TIMOTHE-BOT\n╰━━━━━━━━━━━━━━╯\n${config.footer}`);
  if (cmd === "botinfo") return reply(`╭━━━〔 📊 BOTINFO 〕━━━╮\n┃ 🤖 Bot : IR TIMOTHE-BOT\n┃ 👑 Owner : Timothée\n┃ ⚡ Préfixe : .\n┃ 📋 Commandes : 72\n┃ ⏱️ Runtime : ${runtime()}\n╰━━━━━━━━━━━━━━╯\n${config.footer}`);
  if (cmd === "settings") {
    let lines = "";
    for (const k of Object.keys(INFO).slice(0,16)) lines += `┃ ${k} : ${user.settings[k] ? "ACTIVÉ ✅" : "DÉSACTIVÉ ❌"}\n`;
    return reply(`╭━━━〔 ⚙️ SETTINGS AUTO 〕━━━╮\n${lines}╰━━━━━━━━━━━━━━╯\n${config.footer}`);
  }
  if (cmd === "protection") {
    let lines = "";
    for (const k of Object.keys(INFO).slice(16)) lines += `┃ ${k} : ${settings[k] ? "ACTIVÉ ✅" : "DÉSACTIVÉ ❌"}\n`;
    return reply(`╭━━━〔 🛡️ PROTECTIONS 〕━━━╮\n${lines}╰━━━━━━━━━━━━━━╯\n${config.footer}`);
  }
  if (cmd === "self") { user.mode = "self"; save(); return reply(`╭━━━〔 🔒 SELF 〕━━━╮\n┃ Toi seul utilises le bot\n╰━━━━━━━━━━━━━━╯\n${config.footer}`); }
  if (cmd === "public") { user.mode = "public"; save(); return reply(`╭━━━〔 🌍 PUBLIC 〕━━━╮\n┃ Tout le monde utilise le bot\n╰━━━━━━━━━━━━━━╯\n${config.footer}`); }

  if (cmd === "vv" || cmd === "viewonce" || cmd === "viewonace") {
    const quoted = unwrap(ctx?.quotedMessage);
    if (!quoted) return reply(`👁️ Réponds à une photo ou vidéo vue unique avec .vv\n${config.footer}`);
    const media = quoted.imageMessage || quoted.videoMessage || quoted.audioMessage;
    if (!media) return reply(`👁️ Ce message n'est pas une vue unique\nRéponds à la photo/vidéo vue unique avec .vv\n${config.footer}`);
    try {
      const fake = {
        key: { remoteJid: jid, id: ctx.stanzaId, participant: quotedSender, fromMe: false },
        message: quoted
      };
      const buffer = await downloadMediaMessage(fake, "buffer", {}, { reuploadRequest: sock.updateMediaMessage });
      const caption = `👁️ Vue unique récupérée\n${media.caption || ""}\n${config.footer}`;
      if (quoted.imageMessage) return sock.sendMessage(jid, { image: buffer, caption }, { quoted: msg });
      if (quoted.videoMessage) return sock.sendMessage(jid, { video: buffer, caption }, { quoted: msg });
      return sock.sendMessage(jid, { audio: buffer, mimetype: media.mimetype || "audio/mp4", ptt: !!media.ptt }, { quoted: msg });
    } catch (e) {
      console.log("Erreur vv:", e?.message || e);
      return reply(`❌ Impossible de récupérer cette vue unique\nElle est peut-être déjà ouverte ou trop vieille\n${config.footer}`);
    }
  }

  if (!isGroup) return;
  if (cmd === "rapport") { const m = await sock.groupMetadata(jid); return reply(rapport(jid, m.participants.length)); }
  if (cmd === "warn") {
    if (!target) return reply(`⚠️ Mentionne un membre et donne la raison\nExemple : .warn @membre spam\n${config.footer}`);
    const reason = args.filter(a => !a.startsWith("@")).join(" ");
    if (!reason) return reply(`⚠️ Raison obligatoire\nExemple : .warn @membre spam\n${config.footer}`);
    return addWarn(sock, jid, target, reason, "Timothée");
  }
  if (cmd === "listwarn") return reply(listWarn(jid));
  if (cmd === "unwarn" && target) { if (group.warns[target]) group.warns[target].pop(); save(); return reply(`💚 1 warn enlevé à @${target.split("@")[0]}\n${config.footer}`, [target]); }
  if (cmd === "resetwarn") { group.warns = {}; save(); return reply(`♻️ Warns remis à zéro\n${config.footer}`); }
  if (cmd === "kick" && target) { await sock.groupParticipantsUpdate(jid, [target], "remove").catch(()=>{}); return reply(`👢 @${target.split("@")[0]} expulsé\n${config.footer}`, [target]); }
  if (cmd === "promote" && target) { await sock.groupParticipantsUpdate(jid, [target], "promote").catch(()=>{}); return reply(`⬆️ @${target.split("@")[0]} est admin\n${config.footer}`, [target]); }
  if (cmd === "demote" && target) { await sock.groupParticipantsUpdate(jid, [target], "demote").catch(()=>{}); return reply(`⬇️ @${target.split("@")[0]} n'est plus admin\n${config.footer}`, [target]); }
  if (cmd === "tagall" || cmd === "hidetag") {
    const m = await sock.groupMetadata(jid);
    const ids = m.participants.map(p => p.id);
    const t = cmd === "tagall" ? ids.map(i => "@" + i.split("@")[0]).join(" ") : (args.join(" ") || "📢");
    return sock.sendMessage(jid, { text: t + "\n" + config.footer, mentions: ids });
  }
  if (cmd === "close") { await sock.groupSettingUpdate(jid, "announcement").catch(()=>{}); return reply(`🔒 Groupe fermé\n${config.footer}`); }
  if (cmd === "open") { await sock.groupSettingUpdate(jid, "not_announcement").catch(()=>{}); return reply(`🔓 Groupe ouvert\n${config.footer}`); }
  if (cmd === "linkgroup") { const code = await sock.groupInviteCode(jid).catch(()=>null); return reply(`🔗 https://chat.whatsapp.com/${code}\n${config.footer}`); }
  if (cmd === "setname") { await sock.groupUpdateSubject(jid, args.join(" ")).catch(()=>{}); return reply(`📛 Nom changé\n${config.footer}`); }
  if (cmd === "setdesc") { await sock.groupUpdateDescription(jid, args.join(" ")).catch(()=>{}); return reply(`📝 Description changée\n${config.footer}`); }
}

module.exports = { handle };
