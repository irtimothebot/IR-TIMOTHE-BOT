process.on('unhandledRejection', e => console.log('Erreur ignoree:', e?.message || e));
process.on('uncaughtException', e => console.log('Erreur ignoree:', e?.message || e));

const express = require("express");
const path = require("path");
const fs = require("fs-extra");
const pino = require("pino");
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, Browsers } = require("@whiskeysockets/baileys");
const config = require("./config");
const { getUser, getGroup } = require("./database");
const { handle } = require("./handler");
const { checkProtections } = require("./protections");
const { onParticipants } = require("./welcome");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
const sessions = {};
let emojiIndex = 0;
function nextEmoji() { return config.emojis[emojiIndex++ % config.emojis.length]; }

async function startBot(number) {
  if (sessions[number]) return sessions[number];
  const folder = path.join(__dirname, "sessions", number);
  fs.ensureDirSync(folder);
  const { state, saveCreds } = await useMultiFileAuthState(folder);
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false,
    syncFullHistory: false,
    markOnlineOnConnect: false,
    browser: Browsers.ubuntu("Chrome"),
    getMessage: async () => ({ conversation: "" })
  });
  sessions[number] = sock;
  sock.ev.on("creds.update", saveCreds);
  sock.ev.on("connection.update", (u) => {
    if (u.connection === "close") {
      delete sessions[number];
      if (u.lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut && sock.authState.creds.registered) {
        setTimeout(() => startBot(number).catch(() => {}), 3000);
      }
    }
    if (u.connection === "open") console.log("🦁 IR TIMOTHE-BOT connecté :", number);
  });
  sock.ev.on("group-participants.update", (u) => onParticipants(sock, u).catch(() => {}));
  sock.ev.on("messages.upsert", async ({ messages }) => {
    try {
      const msg = messages[0];
      if (!msg?.message) return;
      if (msg.key.remoteJid === "status@broadcast" && !getUser(number).settings.autoviewstatus) return;
      const jid = msg.key.remoteJid;
      const sender = msg.key.participant || jid;
      const text = msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || "";
      const user = getUser(number);
      const s = user.settings;
      if (jid.endsWith("@g.us")) getGroup(jid).stats.messages++;
      if (s.autoread) await sock.readMessages([msg.key]).catch(() => {});
      if (s.autotyping) await sock.sendPresenceUpdate("composing", jid).catch(() => {});
      if (s.autorecording) await sock.sendPresenceUpdate("recording", jid).catch(() => {});
      const isMedia = !!(msg.message.imageMessage || msg.message.videoMessage || msg.message.audioMessage);
      const isPrivate = !jid.endsWith("@g.us");
      const react = s.reactall || s.autoreact || (s.autoreactpv && isPrivate) || (s.reactmedia && isMedia) || (s.reactmediapv && isMedia && isPrivate);
      if (react && !msg.key.fromMe) await sock.sendMessage(jid, { react: { text: nextEmoji(), key: msg.key } }).catch(() => {});
      const blocked = await checkProtections(sock, msg, text, sender, false).catch(() => false);
      if (blocked) return;
      if (user.mode === "self" && !msg.key.fromMe) return;
      await handle(sock, msg, text, sender, number).catch(() => {});
    } catch (e) {
      console.log("Erreur message ignoree:", e?.message || e);
    }
  });
  return sock;
}

app.post("/pair", async (req, res) => {
  const number = String(req.body.number || "").replace(/\D/g, "");
  if (number.length < 8) return res.json({ error: "Numéro invalide, tape ton indicatif + numéro" });
  try {
    if (sessions[number]?.authState?.creds?.registered) return res.json({ message: "Déjà connecté 🦁 IR TIMOTHE-BOT" });
    if (sessions[number]) { try { sessions[number].end(); } catch {} delete sessions[number]; }
    await fs.remove(path.join(__dirname, "sessions", number));
    const sock = await startBot(number);
    await new Promise(r => setTimeout(r, 3000));
    const code = await sock.requestPairingCode(number);
    res.json({ code });
  } catch (e) { console.log(e); res.json({ error: "Erreur, réessaie dans 1 minute" }); }
});

app.get("/", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("🦁 IR TIMOTHE-BOT site en ligne, port", PORT));
