const config = require("./config");
const { save } = require("./database");

const INFO = {
  autoread: ["👁️","AUTOREAD","Messages lus tout seul, coches bleues"],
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
  antiviewonce: ["👁️","ANTIVIEWONCE","Vue unique récupérée automatiquement"],
  antiedit: ["✏️","ANTIEDIT","Messages modifiés récupérés"],
  antilink: ["🔗","ANTILINK","Liens supprimés + warn"],
  antichannel: ["📺","ANTICHANNEL","Chaînes interdites + warn"],
  antistatus: ["📲","ANTISTATUS","Mentions de statut interdites + warn"],
  antibadword: ["🤬","ANTIBADWORD","Insultes supprimées + warn"],
  antitag: ["🏷️","ANTITAG","Tags de masse interdits + warn"],
  antispam: ["📢","ANTISPAM","Spam bloqué + warn"],
  welcome: ["👋","WELCOME","Bienvenue aux nouveaux"],
  goodbye: ["🚪","GOODBYE","Au revoir à ceux qui partent"],
  warn3: ["⚠️","WARN3","Expulsion après 3 warns"],
  warn10: ["⚠️","WARN10","Expulsion après 10 warns"]
};

// Commandes qui font la même chose : elles s'allument ensemble
const FAMILLES = [
  ["autoreactstatus", "statusreact", "autostatus"],
  ["autoviewstatus", "autostatus"]
];

function box(name, state) {
  const i = INFO[name];
  return `╭━━━〔 ${i[0]} ${i[1]} 〕━━━╮\n┃ État : ${state ? "ACTIVÉ ✅" : "DÉSACTIVÉ ❌"}\n┃ ➜ ${i[2]}\n┃ Activer : .${name} on\n┃ Désactiver : .${name} off\n╰━━━━━━━━━━━━━━╯\n${config.footer}`;
}

function toggle(settings, name, arg) {
  if (!INFO[name]) return null;
  const a = String(arg || "").toLowerCase();
  let valeur;
  if (["on", "activer", "active", "oui", "1", "true"].includes(a)) valeur = true;
  else if (["off", "desactiver", "désactiver", "non", "0", "false"].includes(a)) valeur = false;
  else return box(name, settings[name]);

  settings[name] = valeur;

  // Les commandes de la même famille suivent
  for (const famille of FAMILLES) {
    if (famille.includes(name)) {
      for (const autre of famille) settings[autre] = valeur;
    }
  }

  // Réagir aux statuts demande de les voir d'abord
  if (valeur && ["autoreactstatus", "statusreact"].includes(name)) {
    settings.autoviewstatus = true;
  }

  if (name === "warn3" && settings.warn3) settings.warn10 = false;
  if (name === "warn10" && settings.warn10) settings.warn3 = false;
  save();
  return box(name, settings[name]);
}

module.exports = { INFO, box, toggle };
