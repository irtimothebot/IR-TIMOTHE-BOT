process.on('unhandledRejection', e => console.log('Erreur ignoree:', e?.message || e));
process.on('uncaughtException', e => console.log('Erreur ignoree:', e?.message || e));

const express = require("express");
const path = require("path");
const fs = require("fs-extra");
const pino = require("pino");
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, Browsers, downloadMediaMessage } = require("@whiskeysockets/baileys");
const config = require("./config");
const { getUser, getGroup } = require("./database");
const { handle } = require("./handler");
const { checkProtections } = require("./protections");
const { onParticipants } = require("./welcome");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
const sessions = {};
const msgCache = new Map();
let emojiIndex = 0;
const startTime = Date.now();
function nextEmoji() { return config.emojis[emojiIndex++ % config.emojis.length]; }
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
function textOf(m) {
  const u = unwrap(m);
  return u?.conversation || u?.extendedTextMessage?.text || u?.imageMessage?.caption || u?.videoMessage?.caption || "";
}
function mediaOf(m) {
  const u = unwrap(m);
  if (!u) return null;
  const vo = isViewOnce(m);
  if (u.imageMessage) return { type:"image", media:u.imageMessage, message:u, viewOnce:vo || !!u.imageMessage.viewOnce };
  if (u.videoMessage) return { type:"video", media:u.videoMessage, message:u, viewOnce:vo || !!u.videoMessage.viewOnce };
  if (u.audioMessage) return { type:"audio", media:u.audioMessage, message:u, viewOnce:vo || !!u.audioMessage.viewOnce };
  return null;
}

async function startBot(number) {
  if (sessions[number]) return sessions[number];
  const folder = path.join(__dirname, "sessions", number);
  fs.ensureDirSync(folder);
  const { state, saveCreds } = await useMultiFileAuthState(folder);
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({
    version, auth: state, logger: pino({ level:"silent" }),
    printQRInTerminal:false, syncFullHistory:false, markOnlineOnConnect:false,
    browser: Browsers.ubuntu("Chrome"),
    getMessage: async (key) => msgCache.get(key.id)?.message || { conversation:"" }
  });
  sessions[number] = sock;
  const ownerJid = number + "@s.whatsapp.net";

  const bioTimer = setInterval(async () => {
    try {
      if (!getUser(number).settings.autobio) return;
      const heure = new Date().toLocaleTimeString("fr-FR",{ hour:"2-digit", minute:"2-digit", timeZone:"Africa/Kinshasa" });
      const s = Math.floor((Date.now()-startTime)/1000);
      await sock.updateProfileStatus(`🦁 IR TIMOTHE-BOT | ${heure} Kinshasa | En ligne ${Math.floor(s/3600)}h${Math.floor(s%3600/60)}m`);
    } catch {}
  }, 10 * 60 * 1000);

  sock.ev.on("creds.update", saveCreds);
  sock.ev.on("connection.update", async (u) => {
    if (u.connection === "close") {
      clearInterval(bioTimer);
      delete sessions[number];
      if (u.lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut && sock.authState.creds.registered) {
        setTimeout(() => startBot(number).catch(()=>{}), 3000);
      }
    }
    if (u.connection === "open") {
      console.log("🦁 IR TIMOTHE-BOT connecté :", number);
      try {
        const s = getUser(number).settings;
        if (s.autobio) await sock.updateProfileStatus("🦁 IR TIMOTHE-BOT en ligne | © Timothée");
      } catch {}
    }
  });
  sock.ev.on("group-participants.update", (u) => onParticipants(sock,u).catch(()=>{}));

  sock.ev.on("messages.update", async (updates) => {
    const s = getUser(number).settings;
    for (const u of updates) {
      try {
        const old = msgCache.get(u.key.id);
        if (!old || old.key.fromMe) continue;
        const sender = old.key.participant || old.key.remoteJid;
        if (s.antidelete && u.update?.message === null) {
          await sock.sendMessage(ownerJid, { text:`🗑️ ANTIDELETE\nDe : @${sender.split("@")[0]}\nMessage supprimé : ${textOf(old.message) || "(média)"}\n${config.footer}`, mentions:[sender] });
          const found = mediaOf(old.message);
          if (found) {
            const buffer = await downloadMediaMessage(old,"buffer",{},{ reuploadRequest:sock.updateMediaMessage }).catch(()=>null);
            if (buffer && found.type==="image") await sock.sendMessage(ownerJid,{ image:buffer, caption:"🗑️ Photo supprimée" });
            if (buffer && found.type==="video") await sock.sendMessage(ownerJid,{ video:buffer, caption:"🗑️ Vidéo supprimée" });
            if (buffer && found.type==="audio") await sock.sendMessage(ownerJid,{ audio:buffer, mimetype:found.media.mimetype||"audio/mp4", ptt:!!found.media.ptt });
          }
        }
        const edited = u.update?.message?.protocolMessage?.editedMessage || u.update?.message?.editedMessage?.message;
        if (s.antiedit && edited) {
          await sock.sendMessage(ownerJid, { text:`✏️ ANTIEDIT\nDe : @${sender.split("@")[0]}\nAvant : ${textOf(old.message)}\nAprès : ${textOf(edited)}\n${config.footer}`, mentions:[sender] });
        }
      } catch {}
    }
  });

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    for (const msg of messages) {
      try {
        if (!msg?.message) continue;
        const jid = msg.key.remoteJid;
        const sender = msg.key.participant || msg.key.participantAlt || jid;
        const user = getUser(number);
        const s = user.settings;
        const isStatus = jid === "status@broadcast";

        const protocol = msg.message.protocolMessage;
        if (protocol?.type === 0 && s.antidelete) {
          const old = msgCache.get(protocol.key?.id);
          if (old && !old.key.fromMe) {
            const from = old.key.participant || old.key.remoteJid;
            await sock.sendMessage(ownerJid,{ text:`🗑️ ANTIDELETE\nDe : @${from.split("@")[0]}\nMessage supprimé : ${textOf(old.message)||"(média)"}\n${config.footer}`, mentions:[from] }).catch(()=>{});
          }
          continue;
        }
        if (protocol?.editedMessage && s.antiedit) {
          const old = msgCache.get(protocol.key?.id);
          if (old && !old.key.fromMe) {
            const from = old.key.participant || old.key.remoteJid;
            await sock.sendMessage(ownerJid,{ text:`✏️ ANTIEDIT\nDe : @${from.split("@")[0]}\nAvant : ${textOf(old.message)}\nAprès : ${textOf(protocol.editedMessage)}\n${config.footer}`, mentions:[from] }).catch(()=>{});
          }
          continue;
        }

        msgCache.set(msg.key.id, msg);
        if (msgCache.size > 500) msgCache.delete(msgCache.keys().next().value);

        if (isStatus) {
          if (msg.key.fromMe) continue;
          const voir = s.autoviewstatus || s.autoreactstatus || s.statusreact || s.autostatus || s.reactall;
          const reagir = s.autoreactstatus || s.statusreact || s.autostatus || s.reactall;
          console.log("Statut reçu de", sender, "voir:", !!voir, "réagir:", !!reagir);
          if (voir) await sock.readMessages([msg.key]).catch(e=>console.log("Statut vu raté:", e?.message));
          if (reagir) {
            const emoji = nextEmoji();
            await sock.sendMessage("status@broadcast", { react:{ text:emoji, key:msg.key } }, { statusJidList:[sender] })
              .then(()=>console.log("Statut réaction envoyée:", emoji, "à", sender))
              .catch(e=>console.log("Statut réaction ratée:", e?.message));
          }
          continue;
        }

        const text = textOf(msg.message);
        if (jid.endsWith("@g.us")) getGroup(jid).stats.messages++;

        const found = mediaOf(msg.message);
        if (s.antiviewonce && found?.viewOnce && !msg.key.fromMe) {
          downloadMediaMessage({ key:msg.key, message:found.message },"buffer",{},{ reuploadRequest:sock.updateMediaMessage })
            .then(async buffer => {
              const caption = `👁️ ANTIVIEWONCE\nDe : @${sender.split("@")[0]}\n${found.media.caption||""}\n${config.footer}`;
              if (found.type==="image") await sock.sendMessage(ownerJid,{ image:buffer, caption, mentions:[sender] });
              if (found.type==="video") await sock.sendMessage(ownerJid,{ video:buffer, caption, mentions:[sender] });
              if (found.type==="audio") await sock.sendMessage(ownerJid,{ audio:buffer, mimetype:found.media.mimetype||"audio/mp4", ptt:!!found.media.ptt });
            }).catch(e=>console.log("ANTIVIEWONCE ratée:", e?.message));
        }

        if (!msg.key.fromMe) {
          if (s.autoread) await sock.readMessages([msg.key]).catch(()=>{});
          if (s.autotyping) await sock.sendPresenceUpdate("composing",jid).catch(()=>{});
          if (s.autorecording) await sock.sendPresenceUpdate("recording",jid).catch(()=>{});
          const isMedia = !!found;
          const isPrivate = !jid.endsWith("@g.us");
          const react = s.reactall || s.autoreact || (s.autoreactpv && isPrivate) || (s.reactmedia && isMedia) || (s.reactmediapv && isMedia && isPrivate);
          if (react) await sock.sendMessage(jid,{ react:{ text:nextEmoji(), key:msg.key } }).catch(()=>{});
        }
        const blocked = await checkProtections(sock,msg,text,sender,false).catch(()=>false);
        if (blocked && !found?.viewOnce) continue;
        if (user.mode === "self" && !msg.key.fromMe && !found?.viewOnce) continue;
        await handle(sock,msg,text,sender,number).catch(e=>console.log("Handler:",e?.message||e));
      } catch (e) { console.log("Erreur message ignoree:", e?.message || e); }
    }
  });
  return sock;
}

app.post("/pair", async (req,res) => {
  const number = String(req.body.number || "").replace(/\D/g,"");
  if (number.length < 8) return res.json({ error:"Numéro invalide, tape ton indicatif + numéro" });
  try {
    if (sessions[number]?.authState?.creds?.registered) return res.json({ message:"Déjà connecté 🦁 IR TIMOTHE-BOT" });
    if (sessions[number]) { try { sessions[number].end(); } catch {} delete sessions[number]; }
    await fs.remove(path.join(__dirname,"sessions",number));
    const sock = await startBot(number);
    await new Promise(r=>setTimeout(r,3000));
    const code = await sock.requestPairingCode(number);
    res.json({ code });
  } catch(e) { console.log(e); res.json({ error:"Erreur, réessaie dans 1 minute" }); }
});

app.get("/", (req,res) => res.sendFile(path.join(__dirname,"public","index.html")));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("🦁 IR TIMOTHE-BOT site en ligne, port", PORT));
