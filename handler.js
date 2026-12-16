const config = require("./config");
const { menu } = require("./menu");
const { getUser, getGroup, save } = require("./database");
const { INFO, toggle } = require("./toggles");
const { addWarn, listWarn } = require("./warn");
const { rapport } = require("./welcome");
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const sharp = require("sharp");
const axios = require("axios");
const startTime = Date.now();
const viewOnceCache = new Map();
const savedMessages = new Map();

const HELP = {
  menu:"voir le menu\nExemple : .menu", allmenu:"toutes les commandes\nExemple : .allmenu",
  help:"aide d'une commande\nExemple : .help vv", ping:"vitesse du bot\nExemple : .ping",
  runtime:"temps en ligne\nExemple : .runtime", owner:"contact du créateur\nExemple : .owner",
  botinfo:"infos du bot\nExemple : .botinfo", react:"réagir à un message\nRéponds au message : .react ❤️",
  vv:"ouvrir une vue unique\nRéponds à la vue unique : .vv", viewonce:"même chose que .vv\nRéponds : .viewonce",
  protection:"voir les protections\nExemple : .protection", rapport:"rapport du groupe\nExemple : .rapport",
  warn:"avertir un membre\nExemple : .warn @membre spam", unwarn:"retirer un warn\nExemple : .unwarn @membre",
  listwarn:"liste des warns\nExemple : .listwarn", resetwarn:"effacer les warns\nExemple : .resetwarn",
  kick:"retirer un membre\nExemple : .kick @membre", add:"ajouter un membre\nExemple : .add 2438xxxxxxxx",
  promote:"mettre admin\nExemple : .promote @membre", demote:"retirer admin\nExemple : .demote @membre",
  tagall:"mentionner tout le monde\nExemple : .tagall", hidetag:"mentionner en secret\nExemple : .hidetag bonjour",
  delete:"supprimer un message\nRéponds au message : .delete", close:"fermer le groupe\nExemple : .close",
  open:"ouvrir le groupe\nExemple : .open", linkgroup:"lien du groupe\nExemple : .linkgroup",
  invite:"lien d'invitation\nExemple : .invite", setname:"changer nom\nExemple : .setname Mon Groupe",
  setdesc:"changer description\nExemple : .setdesc Bienvenue", setppgroup:"photo du groupe\nRéponds à une image : .setppgroup",
  sticker:"créer un sticker\nRéponds à une image : .sticker", s:"sticker raccourci\nRéponds à une image : .s",
  attp:"sticker texte couleur\nExemple : .attp Timothée", ttp:"sticker texte\nExemple : .ttp Timothée",
  toimg:"sticker en image\nRéponds au sticker : .toimg", emojimix:"mélanger 2 emojis\nExemple : .emojimix 😂+❤️",
  save:"sauvegarder\nRéponds au message : .save", getsave:"récupérer\nExemple : .getsave",
  quoted:"voir message cité\nRéponds : .quoted", forward:"transférer ici\nRéponds : .forward",
  self:"toi seul\nExemple : .self", public:"tout le monde\nExemple : .public",
  settings:"tes réglages\nExemple : .settings", block:"bloquer\nExemple : .block @membre",
  unblock:"débloquer\nExemple : .unblock @membre", broadcast:"message à tous tes groupes\nExemple : .broadcast bonjour",
  restart:"redémarrer\nExemple : .restart", shutdown:"redémarrer aussi, Render relance\nExemple : .shutdown"
};
function helpText(name) {
  const cmd = String(name || "").toLowerCase().replace(".", "");
  if (!cmd) return `╭━━━〔 ❓ HELP 〕━━━╮\n┃ Tape .help + commande\n┃ Exemple : .help vv\n┃ Exemple : .help sticker\n╰━━━━━━━━━━━━━━╯\n${config.footer}`;
  if (INFO[cmd]) return `╭━━━〔 ❓ HELP .${cmd.toUpperCase()} 〕━━━╮\n┃ Exemple : .${cmd} on\n┃ Exemple : .${cmd} off\n╰━━━━━━━━━━━━━━╯\n${config.footer}`;
  if (!HELP[cmd]) return `❓ Commande .${cmd} introuvable\nTape .menu\n${config.footer}`;
  return `╭━━━〔 ❓ HELP .${cmd.toUpperCase()} 〕━━━╮\n┃ .${cmd} ➜ ${HELP[cmd].replace(/\n/g, "\n┃ ")}\n╰━━━━━━━━━━━━━━╯\n${config.footer}`;
}
function runtime() { const s = Math.floor((Date.now()-startTime)/1000); return `${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m ${s%60}s`; }
function isViewOnce(m) {
  if (!m) return false;
  if (m.viewOnceMessage || m.viewOnceMessageV2 || m.viewOnceMessageV2Extension) return true;
  const inner = m.ephemeralMessage?.message || m.deviceSentMessage?.message;
  return inner ? isViewOnce(inner) : false;
}
function unwrap(m) {
  if (!m) return null;
  const inner = m.viewOnceMessage?.message || m.viewOnceMessageV2?.message || m.viewOnceMessageV2Extension?.message || m.ephemeralMessage?.message || m.deviceSentMessage?.message;
  return inner ? unwrap(inner) : m;
}
function mediaOf(m) {
  const u = unwrap(m); if (!u) return null;
  const vo = isViewOnce(m);
  if (u.imageMessage) return { type:"image", media:u.imageMessage, message:u, viewOnce:vo || !!u.imageMessage.viewOnce };
  if (u.videoMessage) return { type:"video", media:u.videoMessage, message:u, viewOnce:vo || !!u.videoMessage.viewOnce };
  if (u.audioMessage) return { type:"audio", media:u.audioMessage, message:u, viewOnce:vo || !!u.audioMessage.viewOnce };
  if (u.stickerMessage) return { type:"sticker", media:u.stickerMessage, message:u, viewOnce:false };
  if (u.documentMessage) return { type:"document", media:u.documentMessage, message:u, viewOnce:false };
  return null;
}
async function download(sock, jid, ctx, msg, found) {
  return downloadMediaMessage({ key:{ remoteJid:jid, id:ctx?.stanzaId || msg.key.id, participant:ctx?.participant, fromMe:false }, message:found.message }, "buffer", {}, { reuploadRequest:sock.updateMediaMessage });
}
async function toSticker(buffer) {
  return sharp(buffer).resize(512,512,{ fit:"contain", background:{r:0,g:0,b:0,alpha:0} }).webp().toBuffer();
}
function esc(t){ return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
async function textSticker(text, color) {
  const words = text.split(/\s+/); const lines=[]; let line="";
  for (const w of words) { if ((line+" "+w).trim().length > 12) { lines.push(line.trim()); line=w; } else line += " "+w; }
  if (line.trim()) lines.push(line.trim());
  const size = lines.length > 3 ? 54 : 76;
  const tspans = lines.slice(0,5).map((l,i)=>`<tspan x="256" dy="${i===0?0:size+8}">${esc(l)}</tspan>`).join("");
  const y = 256 - ((Math.min(lines.length,5)-1)*(size+8))/2;
  const svg = `<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg"><text x="256" y="${y}" font-family="DejaVu Sans, Arial" font-size="${size}" font-weight="bold" fill="${color}" stroke="black" stroke-width="3" text-anchor="middle" dominant-baseline="middle">${tspans}</text></svg>`;
  return sharp(Buffer.from(svg)).webp().toBuffer();
}
async function emojiPng(emoji) {
  const code = [...emoji].map(c=>c.codePointAt(0).toString(16)).filter(c=>c!=="fe0f").join("-");
  const r = await axios.get(`https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/${code}.png`, { responseType:"arraybuffer" });
  return sharp(Buffer.from(r.data)).resize(300,300).png().toBuffer();
}
async function sendSaved(sock, jid, msg, saved) {
  if (!saved) return sock.sendMessage(jid,{ text:`📂 Rien de sauvegardé\n${config.footer}` },{ quoted:msg });
  if (saved.type === "text") return sock.sendMessage(jid,{ text:saved.text+"\n"+config.footer },{ quoted:msg });
  if (saved.type === "image") return sock.sendMessage(jid,{ image:saved.buffer, caption:saved.caption || config.footer },{ quoted:msg });
  if (saved.type === "video") return sock.sendMessage(jid,{ video:saved.buffer, caption:saved.caption || config.footer },{ quoted:msg });
  if (saved.type === "audio") return sock.sendMessage(jid,{ audio:saved.buffer, mimetype:saved.mimetype || "audio/mp4", ptt:!!saved.ptt },{ quoted:msg });
  if (saved.type === "sticker") return sock.sendMessage(jid,{ sticker:saved.buffer },{ quoted:msg });
  return sock.sendMessage(jid,{ document:saved.buffer, mimetype:saved.mimetype || "application/octet-stream", fileName:saved.fileName || "fichier" },{ quoted:msg });
}

async function handle(sock, msg, text, sender, ownerNumber) {
  const jid = msg.key.remoteJid;
  const isGroup = jid.endsWith("@g.us");
  const user = getUser(ownerNumber);
  const group = isGroup ? getGroup(jid) : null;
  const settings = isGroup ? group.settings : user.settings;
  const incoming = mediaOf(msg.message);
  if (incoming?.viewOnce && !msg.key.fromMe) {
    viewOnceCache.set(msg.key.id, { ...incoming, key:msg.key, buffer:null });
    downloadMediaMessage({ key:msg.key, message:incoming.message },"buffer",{},{ reuploadRequest:sock.updateMediaMessage })
      .then(buffer=>{
        viewOnceCache.set(msg.key.id,{...incoming,key:msg.key,buffer});
        if(viewOnceCache.size>50) viewOnceCache.delete(viewOnceCache.keys().next().value);
      })
      .catch(e=>console.log("Vue unique téléchargement raté:", e?.message));
  }
  if (!text || !text.startsWith(config.prefix)) return;
  const args = text.slice(1).trim().split(/\s+/).filter(Boolean);
  const cmd = (args.shift() || "").toLowerCase();
  const arg = (args[0] || "").toLowerCase();
  const reply = (t, mentions) => sock.sendMessage(jid,{ text:t, mentions },{ quoted:msg });
  const ctx = msg.message?.extendedTextMessage?.contextInfo;
  const mentioned = ctx?.mentionedJid?.[0];
  const quotedSender = ctx?.participant;
  const target = mentioned || quotedSender || (args[0]?.replace(/\D/g,"").length >= 8 ? args[0].replace(/\D/g,"")+"@s.whatsapp.net" : null);
  const quoted = unwrap(ctx?.quotedMessage);
  const isOwner = msg.key.fromMe || sender?.startsWith(ownerNumber);

  if (cmd === "help") return reply(helpText(args[0]));
  if (INFO[cmd]) {
    if (!isOwner) return reply(`👑 Seul le patron de ce bot peut activer ou désactiver\n${config.footer}`);
    return reply(toggle(settings, cmd, arg));
  }
  if (cmd === "menu" || cmd === "allmenu") return reply(menu());
  if (cmd === "ping") return reply(`╭━━━〔 🏓 PING 〕━━━╮\n┃ ⚡ Vitesse : ${Math.max(0,Date.now()-(msg.messageTimestamp*1000))} ms\n┃ 🦁 IR TIMOTHE-BOT en ligne\n╰━━━━━━━━━━━━━━╯\n${config.footer}`);
  if (cmd === "runtime") return reply(`⏱️ En ligne depuis : ${runtime()}\n${config.footer}`);
  if (cmd === "owner") return reply(`👑 Créateur : Timothée\n🦁 IR TIMOTHE-BOT\n${config.footer}`);
  if (cmd === "botinfo") return reply(`🤖 IR TIMOTHE-BOT\n👑 Owner : Timothée\n⚡ Préfixe : .\n⏱️ Runtime : ${runtime()}\n${config.footer}`);
  if (cmd === "react") {
    if (!ctx?.stanzaId) return reply(`✨ Réponds à un message avec .react ❤️\n${config.footer}`);
    return sock.sendMessage(jid,{ react:{ text:args[0]||"❤️", key:{ remoteJid:jid, id:ctx.stanzaId, participant:quotedSender, fromMe:false } } });
  }
  if (cmd === "settings" || cmd === "protection") {
    const keys = Object.keys(INFO).slice(cmd==="settings"?0:16, cmd==="settings"?16:undefined);
    const lines = keys.map(k=>`┃ ${k} : ${settings[k]?"ACTIVÉ ✅":"DÉSACTIVÉ ❌"}`).join("\n");
    return reply(`╭━━━〔 ${cmd==="settings"?"⚙️ SETTINGS":"🛡️ PROTECTIONS"} 〕━━━╮\n${lines}\n╰━━━━━━━━━━━━━━╯\n${config.footer}`);
  }
  if (cmd === "self") { if (!isOwner) return reply(`👑 Patron seulement\n${config.footer}`); user.mode="self"; save(); return reply(`🔒 SELF activé\n${config.footer}`); }
  if (cmd === "public") { if (!isOwner) return reply(`👑 Patron seulement\n${config.footer}`); user.mode="public"; save(); return reply(`🌍 PUBLIC activé\n${config.footer}`); }
  if (cmd === "block" || cmd === "unblock") {
    if (!isOwner) return reply(`👑 Patron seulement\n${config.footer}`);
    if (!target) return reply(`🚫 Mentionne la personne ou réponds à son message\nExemple : .${cmd} @membre\n${config.footer}`);
    await sock.updateBlockStatus(target,cmd).catch(()=>{});
    return reply(`${cmd==="block"?"🚫":"✅"} @${target.split("@")[0]} ${cmd==="block"?"bloqué":"débloqué"}\n${config.footer}`,[target]);
  }
  if (cmd === "restart" || cmd === "shutdown") { if (!isOwner) return reply(`👑 Patron seulement\n${config.footer}`); await reply(`🔄 Redémarrage... Render relance le bot\n${config.footer}`); setTimeout(()=>process.exit(0),1000); return; }
  if (cmd === "broadcast") {
    if (!isOwner) return reply(`👑 .broadcast est pour le patron seulement\n${config.footer}`);
    const message = args.join(" ");
    if (!message) return reply(`📢 Écris : .broadcast ton message\n${config.footer}`);
    const groups = await sock.groupFetchAllParticipating().catch(()=>({}));
    const ids = Object.keys(groups);
    await reply(`📢 Envoi dans ${ids.length} groupes...\n${config.footer}`);
    for (const id of ids) { await sock.sendMessage(id,{ text:`📢 ${message}\n${config.footer}` }).catch(()=>{}); await new Promise(r=>setTimeout(r,1500)); }
    return reply(`✅ Broadcast fini : ${ids.length} groupes\n${config.footer}`);
  }
  if (cmd === "vv" || cmd === "viewonce" || cmd === "viewonace") {
    if (!ctx?.stanzaId) return reply(`👁️ Réponds à une vue unique avec .vv\n${config.footer}`);
    const cached = viewOnceCache.get(ctx.stanzaId);
    const found = cached || mediaOf(ctx.quotedMessage);
    if (!found) return reply(`👁️ Ce message n'est pas une vue unique\n${config.footer}`);
    try {
      const buffer = cached?.buffer || await downloadMediaMessage(
        { key: cached?.key || { remoteJid:jid, id:ctx.stanzaId, participant:ctx.participant, fromMe:false }, message:found.message },
        "buffer", {}, { reuploadRequest:sock.updateMediaMessage }
      );
      const ownerJid = ownerNumber + "@s.whatsapp.net";
      const from = quotedSender || jid;
      const caption = `👁️ Vue unique récupérée\nDe : @${from.split("@")[0]}\n${found.media.caption||""}\n${config.footer}`;
      if (found.type === "image") await sock.sendMessage(ownerJid,{ image:buffer, caption, mentions:[from] });
      else if (found.type === "video") await sock.sendMessage(ownerJid,{ video:buffer, caption, mentions:[from] });
      else if (found.type === "audio") await sock.sendMessage(ownerJid,{ audio:buffer, mimetype:found.media.mimetype||"audio/mp4", ptt:!!found.media.ptt });
      else await sock.sendMessage(ownerJid,{ document:buffer, mimetype:found.media.mimetype||"application/octet-stream", fileName:found.media.fileName||"fichier", caption });
      if (jid === ownerJid) return;
      return reply(`👁️ Vue unique envoyée en privé au patron ✅\n${config.footer}`);
    } catch(e) {
      return reply(`❌ Vue unique impossible à récupérer\nDemande une nouvelle, ne l'ouvre pas, attends 5 secondes, tape .vv\n${config.footer}`);
    }
  }
  if (cmd === "sticker" || cmd === "s" || cmd === "toimg") {
    const found = mediaOf(ctx?.quotedMessage) || mediaOf(msg.message);
    if (!found || (cmd!=="toimg" && found.type!=="image" && found.type!=="sticker")) return reply(`🖼️ Réponds à une image avec .${cmd}\n${config.footer}`);
    try {
      const buffer = await download(sock,jid,ctx,msg,found);
      if (cmd === "toimg") return sock.sendMessage(jid,{ image:await sharp(buffer).png().toBuffer(), caption:config.footer },{ quoted:msg });
      return sock.sendMessage(jid,{ sticker:await toSticker(buffer) },{ quoted:msg });
    } catch(e) { return reply(`❌ Sticker impossible, réessaie avec une autre image\n${config.footer}`); }
  }
  if (cmd === "attp" || cmd === "ttp") {
    const t = args.join(" ");
    if (!t) return reply(`🔤 Écris : .${cmd} Timothée\n${config.footer}`);
    const colors = ["#ff2d55","#ff9500","#34c759","#007aff","#af52de"];
    const sticker = await textSticker(t, cmd==="attp" ? colors[Math.floor(Math.random()*colors.length)] : "#ffffff");
    return sock.sendMessage(jid,{ sticker },{ quoted:msg });
  }
  if (cmd === "emojimix") {
    const emojis = (args.join("").match(/\p{Extended_Pictographic}/gu) || []);
    if (emojis.length < 2) return reply(`🎭 Écris 2 emojis : .emojimix 😂+❤️\n${config.footer}`);
    try {
      const [a,b] = await Promise.all([emojiPng(emojis[0]), emojiPng(emojis[1])]);
      const sticker = await sharp({ create:{ width:512,height:512,channels:4,background:{r:0,g:0,b:0,alpha:0} } })
        .composite([{ input:a,left:20,top:106 },{ input:b,left:192,top:106 }]).webp().toBuffer();
      return sock.sendMessage(jid,{ sticker },{ quoted:msg });
    } catch { return reply(`❌ Ces emojis ne marchent pas, essaie 😂+❤️\n${config.footer}`); }
  }
  if (cmd === "save" || cmd === "forward" || cmd === "quoted") {
    if (!quoted) return reply(`💾 Réponds au message avec .${cmd}\n${config.footer}`);
    const found = mediaOf(ctx.quotedMessage);
    let saved;
    if (found) {
      try { const buffer = await download(sock,jid,ctx,msg,found); saved = { type:found.type, buffer, caption:found.media.caption, mimetype:found.media.mimetype, ptt:found.media.ptt, fileName:found.media.fileName }; }
      catch { return reply(`❌ Média trop vieux, impossible à récupérer\n${config.footer}`); }
    } else saved = { type:"text", text:quoted.conversation || quoted.extendedTextMessage?.text || "" };
    if (cmd === "save") { savedMessages.set(ownerNumber,saved); return reply(`💾 Sauvegardé, tape .getsave\n${config.footer}`); }
    return sendSaved(sock,jid,msg,saved);
  }
  if (cmd === "getsave") return sendSaved(sock,jid,msg,savedMessages.get(ownerNumber));
  if (cmd === "delete") {
    if (!ctx?.stanzaId) return reply(`🗑️ Réponds au message avec .delete\n${config.footer}`);
    const auteur = quotedSender || sender;
    const cestMoi = auteur?.startsWith(ownerNumber);
    try {
      await sock.sendMessage(jid,{ delete:{ remoteJid:jid, id:ctx.stanzaId, participant:auteur, fromMe:!!cestMoi } });
    } catch(e) {
      console.log("delete:", e?.message);
      return reply(`❌ Suppression refusée\nLe bot doit être admin du groupe pour supprimer les messages des autres\n${config.footer}`);
    }
    return;
  }
  if (!isGroup) return;
  if (cmd === "rapport") { const m = await sock.groupMetadata(jid); return reply(rapport(jid,m.participants.length)); }
  if (cmd === "warn") {
    if (!target) return reply(`⚠️ Mentionne la personne ou réponds à son message\nExemple : .warn @membre spam\n${config.footer}`);
    const reason = args.filter(a=>!a.startsWith("@")).join(" ");
    if (!reason) return reply(`⚠️ Raison obligatoire\nExemple : .warn @membre spam\n${config.footer}`);
    return addWarn(sock,jid,target,reason,"Timothée");
  }
  if (cmd === "listwarn") return reply(listWarn(jid));
  if (cmd === "unwarn") {
    if (!target) return reply(`💚 Mentionne la personne\nExemple : .unwarn @membre\n${config.footer}`);
    if (group.warns[target]) group.warns[target].pop();
    save();
    return reply(`💚 1 warn enlevé à @${target.split("@")[0]}\n${config.footer}`,[target]);
  }
  if (cmd === "resetwarn") { group.warns={}; save(); return reply(`♻️ Warns remis à zéro\n${config.footer}`); }
  if (["kick","add","promote","demote"].includes(cmd)) {
    if (!target) return reply(`👢 Qui ? Mentionne la personne ou réponds à son message\nExemple : .${cmd} @membre\n${config.footer}`);
    const action = { kick:"remove", add:"add", promote:"promote", demote:"demote" }[cmd];
    try {
      const meta = await sock.groupMetadata(jid);
      const me = meta.participants.find(p => p.id?.startsWith(ownerNumber) || p.phoneNumber?.startsWith(ownerNumber));
      if (!me?.admin) return reply(`❌ Le bot n'est pas admin du groupe\nMets ton numéro admin, après réessaie\n${config.footer}`);
      const person = meta.participants.find(p => p.id === target || p.phoneNumber === target);
      const realTarget = person ? person.id : target;
      const result = await sock.groupParticipantsUpdate(jid,[realTarget],action);
      if (result?.[0]?.status && result[0].status !== "200") return reply(`❌ WhatsApp a refusé, code ${result[0].status}\nLa personne est peut-être admin aussi\n${config.footer}`);
    } catch(e) {
      console.log(cmd, e?.message);
      return reply(`❌ WhatsApp a refusé. Le bot est admin du groupe ?\n${config.footer}`);
    }
    const txt = { kick:"expulsé 👢", add:"ajouté ou invité ➕", promote:"est admin ⬆️", demote:"n'est plus admin ⬇️" }[cmd];
    return reply(`@${target.split("@")[0]} ${txt}\n${config.footer}`,[target]);
  }
  if (cmd === "tagall" || cmd === "hidetag") {
    const m = await sock.groupMetadata(jid);
    const ids = m.participants.map(p=>p.id);
    const t = cmd==="tagall" ? ids.map(i=>"@"+i.split("@")[0]).join(" ") : (args.join(" ") || "📢");
    return sock.sendMessage(jid,{ text:t+"\n"+config.footer, mentions:ids });
  }
  if (cmd === "close" || cmd === "open") {
    try { await sock.groupSettingUpdate(jid, cmd==="close"?"announcement":"not_announcement"); }
    catch { return reply(`❌ Le bot doit être admin\n${config.footer}`); }
    return reply(`${cmd==="close"?"🔒 Groupe fermé":"🔓 Groupe ouvert"}\n${config.footer}`);
  }
  if (cmd === "linkgroup" || cmd === "invite") {
    const code = await sock.groupInviteCode(jid).catch(()=>null);
    return reply(code ? `🔗 https://chat.whatsapp.com/${code}\n${config.footer}` : `❌ Le bot doit être admin\n${config.footer}`);
  }
  if (cmd === "setname" || cmd === "setdesc") {
    if (!args.length) return reply(`✏️ Écris le texte après .${cmd}\n${config.footer}`);
    try { cmd==="setname" ? await sock.groupUpdateSubject(jid,args.join(" ")) : await sock.groupUpdateDescription(jid,args.join(" ")); }
    catch { return reply(`❌ Le bot doit être admin\n${config.footer}`); }
    return reply(`✅ Changé\n${config.footer}`);
  }
  if (cmd === "setppgroup") {
    const found = mediaOf(ctx?.quotedMessage);
    if (!found || found.type!=="image") return reply(`🖼️ Réponds à une image avec .setppgroup\n${config.footer}`);
    const buffer = await download(sock,jid,ctx,msg,found).catch(()=>null);
    if (!buffer) return reply(`❌ Image impossible à récupérer\n${config.footer}`);
    try { await sock.updateProfilePicture(jid, await sharp(buffer).resize(640,640,{fit:"cover"}).jpeg().toBuffer()); }
    catch { return reply(`❌ Le bot doit être admin\n${config.footer}`); }
    return reply(`🖼️ Photo du groupe changée\n${config.footer}`);
  }
}
module.exports = { handle };
