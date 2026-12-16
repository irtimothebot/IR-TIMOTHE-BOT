const config = require("./config");
const { menu } = require("./menu");
const { getUser, getGroup, save } = require("./database");
const { INFO, toggle } = require("./toggles");
const { addWarn, listWarn } = require("./warn");
const { rapport } = require("./welcome");
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const startTime = Date.now();
const viewOnceCache = new Map();
const savedMessages = new Map();

const HELP = {
  menu: "voir le menu\nExemple : .menu", allmenu: "toutes les commandes\nExemple : .allmenu",
  help: "aide d'une commande\nExemple : .help vv", ping: "vitesse du bot\nExemple : .ping",
  runtime: "temps en ligne\nExemple : .runtime", owner: "contact du créateur\nExemple : .owner",
  botinfo: "infos du bot\nExemple : .botinfo", react: "réagir à un message\nRéponds au message : .react ❤️",
  autoread: "coches bleues auto\nExemple : .autoread on", reactall: "emoji sur tous les messages\nExemple : .reactall on",
  autoreact: "emoji automatique partout\nExemple : .autoreact on", autoreactpv: "emoji auto en privé\nExemple : .autoreactpv on",
  reactmedia: "emoji sur médias\nExemple : .reactmedia on", reactmediapv: "emoji médias en privé\nExemple : .reactmediapv on",
  autotyping: "en train d'écrire auto\nExemple : .autotyping on", autorecording: "enregistre un audio auto\nExemple : .autorecording on",
  autoviewstatus: "regarder les statuts auto\nExemple : .autoviewstatus on", autoreactstatus: "emoji sur les statuts\nExemple : .autoreactstatus on",
  autostatus: "poster un statut auto\nExemple : .autostatus on", statusreact: "réagir aux statuts\nExemple : .statusreact on",
  autobio: "changer la bio auto\nExemple : .autobio on", antidelete: "récupérer messages supprimés\nExemple : .antidelete on",
  antiviewonce: "vues uniques auto\nExemple : .antiviewonce on",
  vv: "ouvrir une vue unique en normal\nRéponds à la vue unique : .vv\nNe l'ouvre pas avant",
  viewonce: "même chose que .vv\nRéponds à la vue unique : .viewonce",
  antiedit: "voir messages modifiés\nExemple : .antiedit on", protection: "voir les protections\nExemple : .protection",
  antilink: "bloquer les liens\nExemple : .antilink on", antichannel: "bloquer liens de chaînes\nExemple : .antichannel on",
  antistatus: "bloquer mentions de statut\nExemple : .antistatus on", antibadword: "bloquer gros mots\nExemple : .antibadword on",
  antitag: "bloquer les tags\nExemple : .antitag on", antispam: "bloquer le spam\nExemple : .antispam on",
  welcome: "message de bienvenue\nExemple : .welcome on", goodbye: "message d'au revoir\nExemple : .goodbye on",
  rapport: "rapport du groupe\nExemple : .rapport", warn: "avertir un membre\nExemple : .warn @membre spam",
  warn3: "expulser après 3 warns\nExemple : .warn3 on", warn10: "expulser après 10 warns\nExemple : .warn10 on",
  unwarn: "retirer un warn\nExemple : .unwarn @membre", listwarn: "liste des warns\nExemple : .listwarn",
  resetwarn: "effacer les warns\nExemple : .resetwarn", kick: "retirer un membre\nExemple : .kick @membre",
  add: "ajouter un membre\nExemple : .add 2438xxxxxxxx", promote: "mettre admin\nExemple : .promote @membre",
  demote: "retirer admin\nExemple : .demote @membre", tagall: "mentionner tout le monde\nExemple : .tagall",
  hidetag: "mentionner en secret\nExemple : .hidetag bonjour", delete: "supprimer message du bot\nRéponds au message : .delete",
  close: "fermer le groupe\nExemple : .close", open: "ouvrir le groupe\nExemple : .open",
  linkgroup: "lien du groupe\nExemple : .linkgroup", invite: "lien d'invitation\nExemple : .invite",
  setname: "changer nom du groupe\nExemple : .setname Mon Groupe", setdesc: "changer description\nExemple : .setdesc Bienvenue",
  setppgroup: "changer photo du groupe\nRéponds à une image : .setppgroup",
  sticker: "créer un sticker\nRéponds à une image : .sticker", s: "sticker raccourci\nRéponds à une image : .s",
  attp: "sticker texte couleur\nExemple : .attp Timothée", ttp: "sticker texte\nExemple : .ttp Timothée",
  toimg: "sticker en image\nRéponds au sticker : .toimg", emojimix: "mélanger 2 emojis\nExemple : .emojimix 😂+❤️",
  save: "sauvegarder un message\nRéponds au message : .save", getsave: "récupérer sauvegarde\nExemple : .getsave",
  quoted: "voir message cité\nRéponds au message : .quoted", forward: "transférer un message\nRéponds au message : .forward",
  self: "toi seul utilises le bot\nExemple : .self", public: "tout le monde utilise le bot\nExemple : .public",
  settings: "tes réglages\nExemple : .settings", block: "bloquer un numéro\nExemple : .block @membre",
  unblock: "débloquer un numéro\nExemple : .unblock @membre", broadcast: "message à tous\nExemple : .broadcast bonjour",
  restart: "redémarrer le bot\nExemple : .restart", shutdown: "éteindre le bot\nExemple : .shutdown"
};
function helpText(name) {
  const cmd = String(name || "").toLowerCase().replace(".", "");
  if (!cmd) return `╭━━━〔 ❓ HELP 〕━━━╮\n┃ Tape .help + commande\n┃ Exemple : .help vv\n┃ Exemple : .help antilink\n┃ Exemple : .help sticker\n┃ Tape .menu pour tout voir\n╰━━━━━━━━━━━━━━╯\n${config.footer}`;
  if (!HELP[cmd]) return `❓ Commande .${cmd} introuvable\nTape .menu pour voir les commandes\n${config.footer}`;
  return `╭━━━〔 ❓ HELP .${cmd.toUpperCase()} 〕━━━╮\n┃ .${cmd} ➜ ${HELP[cmd].replace(/\n/g, "\n┃ ")}\n╰━━━━━━━━━━━━━━╯\n${config.footer}`;
}
function runtime() {
  const s = Math.floor((Date.now() - startTime) / 1000);
  return `${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m ${s%60}s`;
}
function unwrap(m) {
  if (!m) return null;
  return m.viewOnceMessage?.message || m.viewOnceMessageV2?.message || m.viewOnceMessageV2Extension?.message || m.ephemeralMessage?.message || m;
}
function mediaOf(m) {
  const u = unwrap(m);
  if (!u) return null;
  if (u.imageMessage) return { type: "image", media: u.imageMessage, message: u };
  if (u.videoMessage) return { type: "video", media: u.videoMessage, message: u };
  if (u.audioMessage) return { type: "audio", media: u.audioMessage, message: u };
  if (u.stickerMessage) return { type: "sticker", media: u.stickerMessage, message: u };
  return null;
}

async function handle(sock, msg, text, sender, ownerNumber) {
  const jid = msg.key.remoteJid;
  const isGroup = jid.endsWith("@g.us");
  const user = getUser(ownerNumber);
  const group = isGroup ? getGroup(jid) : null;
  const settings = isGroup ? group.settings : user.settings;
  const incoming = mediaOf(msg.message);
  if (incoming && incoming.media.viewOnce && !msg.key.fromMe) {
    downloadMediaMessage({ key: msg.key, message: incoming.message }, "buffer", {}, { reuploadRequest: sock.updateMediaMessage })
      .then(buffer => {
        viewOnceCache.set(msg.key.id, { ...incoming, buffer });
        if (viewOnceCache.size > 50) viewOnceCache.delete(viewOnceCache.keys().next().value);
        console.log("Vue unique gardée:", msg.key.id);
      }).catch(e => console.log("Erreur cache vue unique:", e?.message || e));
  }
  if (!text.startsWith(config.prefix)) return;
  const args = text.slice(1).trim().split(/\s+/).filter(Boolean);
  const cmd = (args.shift() || "").toLowerCase();
  const arg = (args[0] || "").toLowerCase();
  const reply = (t, mentions) => sock.sendMessage(jid, { text: t, mentions }, { quoted: msg });
  const ctx = msg.message?.extendedTextMessage?.contextInfo;
  const mentioned = ctx?.mentionedJid?.[0];
  const quotedSender = ctx?.participant;
  const target = mentioned || quotedSender || (args[0]?.replace(/\D/g, "").length >= 8 ? args[0].replace(/\D/g, "") + "@s.whatsapp.net" : null);
  const quoted = unwrap(ctx?.quotedMessage);

  if (cmd === "help") return reply(helpText(args[0]));
  if (INFO[cmd]) return reply(toggle(settings, cmd, arg));
  if (cmd === "menu" || cmd === "allmenu") return reply(menu());
  if (cmd === "ping") return reply(`╭━━━〔 🏓 PING 〕━━━╮\n┃ ⚡ Vitesse : ${Date.now() - (msg.messageTimestamp * 1000)} ms\n┃ 🦁 IR TIMOTHE-BOT en ligne\n╰━━━━━━━━━━━━━━╯\n${config.footer}`);
  if (cmd === "runtime") return reply(`⏱️ En ligne depuis : ${runtime()}\n${config.footer}`);
  if (cmd === "owner") return reply(`👑 Créateur : Timothée\n🦁 IR TIMOTHE-BOT\n${config.footer}`);
  if (cmd === "botinfo") return reply(`🤖 IR TIMOTHE-BOT\n👑 Owner : Timothée\n⚡ Préfixe : .\n📋 Commandes : 74\n⏱️ Runtime : ${runtime()}\n${config.footer}`);
  if (cmd === "react") {
    if (!ctx?.stanzaId) return reply(`✨ Réponds à un message avec .react ❤️\n${config.footer}`);
    return sock.sendMessage(jid, { react: { text: args[0] || "❤️", key: { remoteJid: jid, id: ctx.stanzaId, participant: quotedSender, fromMe: false } } });
  }
  if (cmd === "settings") {
    let lines = "";
    for (const k of Object.keys(INFO).slice(0,16)) lines += `┃ ${k} : ${user.settings[k] ? "ACTIVÉ ✅" : "DÉSACTIVÉ ❌"}\n`;
    return reply(`╭━━━〔 ⚙️ SETTINGS 〕━━━╮\n${lines}╰━━━━━━━━━━━━━━╯\n${config.footer}`);
  }
  if (cmd === "protection") {
    let lines = "";
    for (const k of Object.keys(INFO).slice(16)) lines += `┃ ${k} : ${settings[k] ? "ACTIVÉ ✅" : "DÉSACTIVÉ ❌"}\n`;
    return reply(`╭━━━〔 🛡️ PROTECTIONS 〕━━━╮\n${lines}╰━━━━━━━━━━━━━━╯\n${config.footer}`);
  }
  if (cmd === "self") { user.mode = "self"; save(); return reply(`🔒 SELF activé\n${config.footer}`); }
  if (cmd === "public") { user.mode = "public"; save(); return reply(`🌍 PUBLIC activé\n${config.footer}`); }
  if (cmd === "block" && target) { await sock.updateBlockStatus(target, "block").catch(()=>{}); return reply(`🚫 @${target.split("@")[0]} bloqué\n${config.footer}`, [target]); }
  if (cmd === "unblock" && target) { await sock.updateBlockStatus(target, "unblock").catch(()=>{}); return reply(`✅ @${target.split("@")[0]} débloqué\n${config.footer}`, [target]); }
  if (cmd === "restart" || cmd === "shutdown") { await reply(`🔄 Redémarrage...\n${config.footer}`); setTimeout(() => process.exit(0), 1000); return; }
  if (cmd === "broadcast") return reply(`📢 ${args.join(" ") || "Écris : .broadcast ton message"}\n${config.footer}`);

  if (cmd === "vv" || cmd === "viewonce" || cmd === "viewonace") {
    if (!ctx?.stanzaId) return reply(`👁️ Réponds à une vue unique avec .vv\n${config.footer}`);
    const cached = viewOnceCache.get(ctx.stanzaId);
    if (cached) {
      const caption = `👁️ Vue unique récupérée\n${cached.media.caption || ""}\n${config.footer}`;
      if (cached.type === "image") return sock.sendMessage(jid, { image: cached.buffer, caption }, { quoted: msg });
      if (cached.type === "video") return sock.sendMessage(jid, { video: cached.buffer, caption }, { quoted: msg });
      return sock.sendMessage(jid, { audio: cached.buffer, mimetype: cached.media.mimetype || "audio/mp4", ptt: !!cached.media.ptt }, { quoted: msg });
    }
    const found = mediaOf(ctx.quotedMessage);
    if (!found) return reply(`👁️ Ce message n'est pas une vue unique\n${config.footer}`);
    try {
      const buffer = await downloadMediaMessage({ key: { remoteJid: jid, id: ctx.stanzaId, participant: quotedSender, fromMe: false }, message: found.message }, "buffer", {}, { reuploadRequest: sock.updateMediaMessage });
      const caption = `👁️ Vue unique récupérée\n${found.media.caption || ""}\n${config.footer}`;
      if (found.type === "image") return sock.sendMessage(jid, { image: buffer, caption }, { quoted: msg });
      if (found.type === "video") return sock.sendMessage(jid, { video: buffer, caption }, { quoted: msg });
      return sock.sendMessage(jid, { audio: buffer, mimetype: found.media.mimetype || "audio/mp4", ptt: !!found.media.ptt }, { quoted: msg });
    } catch (e) {
      return reply(`❌ Vue unique arrivée avant le démarrage du bot\nDemande une nouvelle vue unique, ne l'ouvre pas, tape .vv\n${config.footer}`);
    }
  }
  if (cmd === "sticker" || cmd === "s" || cmd === "toimg") {
    const found = mediaOf(ctx?.quotedMessage) || mediaOf(msg.message);
    if (!found) return reply(`🖼️ Réponds à une image avec .${cmd}\n${config.footer}`);
    try {
      const buffer = await downloadMediaMessage({ key: { remoteJid: jid, id: ctx?.stanzaId || msg.key.id, participant: quotedSender, fromMe: false }, message: found.message }, "buffer", {}, { reuploadRequest: sock.updateMediaMessage });
      if (cmd === "toimg") return sock.sendMessage(jid, { image: buffer, caption: config.footer }, { quoted: msg });
      return sock.sendMessage(jid, { sticker: buffer }, { quoted: msg });
    } catch { return reply(`❌ Impossible de créer le sticker\n${config.footer}`); }
  }
  if (cmd === "attp" || cmd === "ttp") return reply(`🔤 ${args.join(" ") || "Écris : .attp Timothée"}\n${config.footer}`);
  if (cmd === "emojimix") return reply(`🎭 Écris 2 emojis : .emojimix 😂+❤️\n${config.footer}`);
  if (cmd === "save") {
    if (!quoted) return reply(`💾 Réponds au message avec .save\n${config.footer}`);
    savedMessages.set(ownerNumber, quoted.conversation || quoted.extendedTextMessage?.text || "Média sauvegardé");
    return reply(`💾 Sauvegardé, tape .getsave\n${config.footer}`);
  }
  if (cmd === "getsave") return reply(`📂 ${savedMessages.get(ownerNumber) || "Rien de sauvegardé"}\n${config.footer}`);
  if (cmd === "quoted" || cmd === "forward") return reply(`${quoted?.conversation || quoted?.extendedTextMessage?.text || "Réponds à un message texte"}\n${config.footer}`);
  if (cmd === "delete") {
    if (!ctx?.stanzaId) return reply(`🗑️ Réponds au message du bot avec .delete\n${config.footer}`);
    return sock.sendMessage(jid, { delete: { remoteJid: jid, id: ctx.stanzaId, participant: quotedSender, fromMe: true } });
  }
  if (!isGroup) return;
  if (cmd === "rapport") { const m = await sock.groupMetadata(jid); return reply(rapport(jid, m.participants.length)); }
  if (cmd === "warn") {
    if (!target) return reply(`⚠️ Exemple : .warn @membre spam\n${config.footer}`);
    const reason = args.filter(a => !a.startsWith("@")).join(" ");
    if (!reason) return reply(`⚠️ Raison obligatoire\nExemple : .warn @membre spam\n${config.footer}`);
    return addWarn(sock, jid, target, reason, "Timothée");
  }
  if (cmd === "listwarn") return reply(listWarn(jid));
  if (cmd === "unwarn" && target) { if (group.warns[target]) group.warns[target].pop(); save(); return reply(`💚 1 warn enlevé à @${target.split("@")[0]}\n${config.footer}`, [target]); }
  if (cmd === "resetwarn") { group.warns = {}; save(); return reply(`♻️ Warns remis à zéro\n${config.footer}`); }
  if (cmd === "kick" && target) { await sock.groupParticipantsUpdate(jid, [target], "remove").catch(()=>{}); return reply(`👢 @${target.split("@")[0]} expulsé\n${config.footer}`, [target]); }
  if (cmd === "add" && target) { await sock.groupParticipantsUpdate(jid, [target], "add").catch(()=>{}); return reply(`➕ @${target.split("@")[0]} ajouté ou invité\n${config.footer}`, [target]); }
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
  if (cmd === "linkgroup" || cmd === "invite") { const code = await sock.groupInviteCode(jid).catch(()=>null); return reply(`🔗 https://chat.whatsapp.com/${code}\n${config.footer}`); }
  if (cmd === "setname") { await sock.groupUpdateSubject(jid, args.join(" ")).catch(()=>{}); return reply(`📛 Nom changé\n${config.footer}`); }
  if (cmd === "setdesc") { await sock.groupUpdateDescription(jid, args.join(" ")).catch(()=>{}); return reply(`📝 Description changée\n${config.footer}`); }
  if (cmd === "setppgroup") {
    const found = mediaOf(ctx?.quotedMessage);
    if (!found) return reply(`🖼️ Réponds à une image avec .setppgroup\n${config.footer}`);
    const buffer = await downloadMediaMessage({ key: { remoteJid: jid, id: ctx.stanzaId, participant: quotedSender, fromMe: false }, message: found.message }, "buffer", {}, { reuploadRequest: sock.updateMediaMessage }).catch(()=>null);
    if (buffer) await sock.updateProfilePicture(jid, buffer).catch(()=>{});
    return reply(`🖼️ Photo du groupe changée\n${config.footer}`);
  }
}

module.exports = { handle };
