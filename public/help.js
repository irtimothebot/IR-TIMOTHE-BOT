const config = require("./config");

const HELP = {
  menu: "voir le menu\nExemple : .menu",
  allmenu: "toutes les commandes\nExemple : .allmenu",
  help: "aide d'une commande\nExemple : .help vv",
  ping: "vitesse du bot\nExemple : .ping",
  runtime: "temps en ligne du bot\nExemple : .runtime",
  owner: "contact du créateur\nExemple : .owner",
  botinfo: "infos du bot\nExemple : .botinfo",
  react: "réagir à un message\nRéponds au message : .react ❤️",
  autoread: "lire les messages, coches bleues\nExemple : .autoread on / .autoread off",
  reactall: "emoji sur tous les messages\nExemple : .reactall on",
  autoreact: "emoji automatique partout\nExemple : .autoreact on",
  autoreactpv: "emoji auto seulement en privé\nExemple : .autoreactpv on",
  reactmedia: "emoji sur photos/vidéos/audios\nExemple : .reactmedia on",
  reactmediapv: "emoji médias seulement en privé\nExemple : .reactmediapv on",
  autotyping: "\"en train d'écrire...\" auto\nExemple : .autotyping on",
  autorecording: "\"enregistre un audio...\" auto\nExemple : .autorecording on",
  autoviewstatus: "regarder les statuts auto\nExemple : .autoviewstatus on",
  autoreactstatus: "emoji sur les statuts\nExemple : .autoreactstatus on",
  autostatus: "poster un statut auto\nExemple : .autostatus on",
  statusreact: "réagir aux statuts\nExemple : .statusreact on",
  autobio: "changer la bio auto\nExemple : .autobio on",
  antidelete: "récupérer les messages supprimés\nExemple : .antidelete on",
  antiviewonce: "récupérer les vues uniques automatiquement\nExemple : .antiviewonce on",
  vv: "ouvrir une vue unique en normal\nRéponds à la photo/vidéo vue unique : .vv\nNe l'ouvre pas avant",
  viewonce: "même chose que .vv\nRéponds à la vue unique : .viewonce",
  antiedit: "voir les messages modifiés\nExemple : .antiedit on",
  protection: "voir les protections activées\nExemple : .protection",
  antilink: "bloquer les liens dans le groupe\nExemple : .antilink on",
  antichannel: "bloquer les liens de chaînes\nExemple : .antichannel on",
  antistatus: "bloquer les mentions de statut\nExemple : .antistatus on",
  antibadword: "bloquer les gros mots\nExemple : .antibadword on",
  antitag: "bloquer les tags de tout le monde\nExemple : .antitag on",
  antispam: "bloquer les messages en masse\nExemple : .antispam on",
  welcome: "message de bienvenue\nExemple : .welcome on",
  goodbye: "message d'au revoir\nExemple : .goodbye on",
  rapport: "rapport du groupe\nExemple : .rapport",
  warn: "avertir un membre, raison obligatoire\nExemple : .warn @membre spam",
  warn3: "expulser après 3 avertissements\nExemple : .warn3 on",
  warn10: "expulser après 10 avertissements\nExemple : .warn10 on",
  unwarn: "retirer un avertissement\nExemple : .unwarn @membre",
  listwarn: "liste des avertissements\nExemple : .listwarn",
  resetwarn: "effacer tous les avertissements\nExemple : .resetwarn",
  kick: "retirer un membre du groupe\nExemple : .kick @membre",
  add: "ajouter un membre au groupe\nExemple : .add 2438xxxxxxxx",
  promote: "mettre un membre admin\nExemple : .promote @membre",
  demote: "retirer un admin\nExemple : .demote @membre",
  tagall: "mentionner tout le monde\nExemple : .tagall",
  hidetag: "mentionner sans montrer les noms\nExemple : .hidetag bonjour",
  delete: "supprimer un message du bot\nRéponds au message du bot : .delete",
  close: "fermer le groupe, admins seulement\nExemple : .close",
  open: "ouvrir le groupe à tout le monde\nExemple : .open",
  linkgroup: "lien d'invitation du groupe\nExemple : .linkgroup",
  invite: "lien pour inviter quelqu'un\nExemple : .invite",
  setname: "changer le nom du groupe\nExemple : .setname Mon Groupe",
  setdesc: "changer la description du groupe\nExemple : .setdesc Bienvenue",
  setppgroup: "changer la photo du groupe\nRéponds à une image : .setppgroup",
  sticker: "créer un sticker\nRéponds à une image : .sticker",
  s: "créer un sticker, raccourci\nRéponds à une image : .s",
  attp: "sticker texte en couleur\nExemple : .attp Timothée",
  ttp: "sticker texte simple\nExemple : .ttp Timothée",
  toimg: "transformer un sticker en image\nRéponds au sticker : .toimg",
  emojimix: "mélanger 2 emojis\nExemple : .emojimix 😂+❤️",
  save: "sauvegarder un message\nRéponds au message : .save",
  getsave: "récupérer le message sauvegardé\nExemple : .getsave",
  quoted: "voir le message cité\nRéponds au message : .quoted",
  forward: "transférer un message\nRéponds au message : .forward",
  self: "seulement toi utilises le bot\nExemple : .self",
  public: "tout le monde utilise le bot\nExemple : .public",
  settings: "voir tes réglages du bot\nExemple : .settings",
  block: "bloquer un numéro\nExemple : .block @membre",
  unblock: "débloquer un numéro\nExemple : .unblock @membre",
  broadcast: "envoyer un message à tous\nExemple : .broadcast bonjour",
  restart: "redémarrer le bot\nExemple : .restart",
  shutdown: "éteindre le bot\nExemple : .shutdown"
};

function helpText(name) {
  const cmd = String(name || "").toLowerCase().replace(".", "");
  if (!cmd) {
    return `╭━━━〔 ❓ HELP 〕━━━╮\n┃ Tape .help + commande\n┃ Exemple : .help vv\n┃ Exemple : .help antilink\n┃ Exemple : .help sticker\n┃\n┃ Tape .menu pour toutes\n┃ les commandes\n╰━━━━━━━━━━━━━━╯\n${config.footer}`;
  }
  if (!HELP[cmd]) {
    return `❓ Commande .${cmd} introuvable\nTape .menu pour voir les commandes\n${config.footer}`;
  }
  return `╭━━━〔 ❓ HELP .${cmd.toUpperCase()} 〕━━━╮\n┃ .${cmd} ➜ ${HELP[cmd].replace(/\n/g, "\n┃ ")}\n╰━━━━━━━━━━━━━━╯\n${config.footer}`;
}

module.exports = { helpText };
