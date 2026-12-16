const config = require("./config");
const { save } = require("./database");

const INFO = {
  autoread: ["👁️","AUTOREAD","Messages lus tout seul"],
  reactall: ["💥","REACTALL","Réactions partout, privé + groupes + statuts"],
  autoreact: ["❤️","AUTOREACT","Réaction à tout, texte compris"],
  autoreactpv: ["🔐","AUTOREACTPV","Autoreact privé seulement"],
  reactmedia: ["🎧","REACTMEDIA","Réaction vocaux, photos, vidéos"],
  reactmediapv: ["🔐","REACTMEDIAPV","Reactmedia privé seulement"],
  autotyping: ["⌨️","AUTOTYPING","En train d'écrire tout seul"],
  autorecording: ["🎙️","AUTORECORDING","Enregistre un vocal tout seul"],
  autoviewstatus: ["👀","AUTOVIEWSTATUS","Statuts vus tout seul"],
  autoreactstatus: ["💖","AUTOREACTSTATUS","Statuts aimés tout seul"],
  autostatus: ["📲","AUTOSTATUS","Statuts tout seul"],
  statusreact: ["💥","STATUSREACT","Réactions aux statuts"],
  autobio: ["📝","AUTOBIO","Bio qui change toute seule"],
  antidelete: ["🗑️","ANTIDELETE","Messages supprimés récupérés"],
  antiviewonce: ["👁️‍🗨️","ANTIVIEWONCE","Vue unique récupérée"],
  antiedit: ["✏️","ANTIEDIT","Messages modifiés récupérés"],
  antilink: ["🔗","ANTILINK","Liens supprimés + warn"],
  antichannel: ["📺","ANTICHANNEL","Chaînes interdites + warn"],
  antistatus: ["📲","ANTISTATUS","Mentions de statut interdites + warn"],
  antibadword: ["🤬","ANTIBADWORD","Insultes supprimées + warn"],
  antitag: ["🏷️","ANTITAG","Tags de masse interdits + warn"],
  antispam: ["📢","ANTISPAM","Spam bloqué + warn"],
  welcome: ["👋","WELCOME","Bienvenue aux nouveaux"],
  goodbye: ["🚪","GOODBYE","Au revoir à ceux qui partent"],
  warn3: ["⚠️","WARN3","Warns sur 3, retrait direct"],
  warn10: ["⚠️","WARN10","Warns sur 10, retrait direct"]
};

function box(name, state) {
  const i = INFO[name];
  return `╭━━━〔 ${i[0]} ${i[1]} 〕━━━╮\n┃ État : ${state ? "ACTIVÉ ✅" : "DÉSACTIVÉ ❌"}\n┃ ➜ ${i[2]}\n╰━━━━━━━━━━━━━━╯\n${config.footer}`;
}

function toggle(settings, name, arg) {
  if (!INFO[name]) return null;
  if (arg === "on") settings[name] = true;
  else if (arg === "off") settings[name] = false;
  else return box(name, settings[name]);
  if (name === "warn3" && settings.warn3) settings.warn10 = false;
  if (name === "warn10" && settings.warn10) settings.warn3 = false;
  save();
  return box(name, settings[name]);
}

module.exports = { INFO, box, toggle };
