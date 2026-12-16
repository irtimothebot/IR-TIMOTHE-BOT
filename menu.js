const config = require("./config");

function menu() {
  return `╭━━━〔 🦁 IR TIMOTHE-BOT 👑 〕━━━╮
┃ 🤖 Le Bot Ultime sur WhatsApp
┃ 👑 Owner : Timothée
┃ ⚡ Préfixe : .
┃ 📋 Commandes : 74
╰━━━━━━━━━━━━━━━━━━━━╯

╭─〔 📌 GÉNÉRAL 〕
│ 🦁 .menu ➜ voir le menu
│ 📋 .allmenu ➜ toutes les commandes
│ ❓ .help ➜ aide du bot
│ 🏓 .ping ➜ vitesse du bot
│ ⏱️ .runtime ➜ temps en ligne
│ 👑 .owner ➜ contact du créateur
│ 📊 .botinfo ➜ infos du bot
│ ✨ .react ➜ réagir à un message
╰───────────────

╭─〔 🤖 AUTO 〕
│ 👁️ .autoread on/off ➜ lire les messages, coches bleues
│ 💥 .reactall on/off ➜ emoji sur tous les messages
│ ❤️ .autoreact on/off ➜ emoji automatique partout
│ 🔐 .autoreactpv on/off ➜ emoji auto seulement en privé
│ 🎧 .reactmedia on/off ➜ emoji sur photos/vidéos/audios
│ 🔐 .reactmediapv on/off ➜ emoji médias seulement en privé
│ ⌨️ .autotyping on/off ➜ "en train d'écrire..." auto
│ 🎙️ .autorecording on/off ➜ "enregistre un audio..." auto
│ 👀 .autoviewstatus on/off ➜ regarder les statuts auto
│ 💖 .autoreactstatus on/off ➜ emoji sur les statuts
│ 📲 .autostatus on/off ➜ poster un statut auto
│ 💥 .statusreact on/off ➜ réagir aux statuts
│ 📝 .autobio on/off ➜ changer la bio auto
│ 🗑️ .antidelete on/off ➜ récupérer les messages supprimés
│ 👁️ .antiviewonce on/off ➜ récupérer les vues uniques auto
│ 👁️ .vv ➜ ouvrir une vue unique en normal, répondre au message
│ 👁️ .viewonce ➜ même chose que .vv
│ ✏️ .antiedit on/off ➜ voir les messages modifiés
╰───────────────

╭─〔 🛡️ PROTECTIONS 〕
│ 📊 .protection ➜ voir les protections activées
│ 🔗 .antilink on/off ➜ bloquer les liens dans le groupe
│ 📺 .antichannel on/off ➜ bloquer les liens de chaînes
│ 📲 .antistatus on/off ➜ bloquer les mentions de statut
│ 🤬 .antibadword on/off ➜ bloquer les gros mots
│ 🏷️ .antitag on/off ➜ bloquer les tags de tout le monde
│ 📢 .antispam on/off ➜ bloquer les messages en masse
│ 👋 .welcome on/off ➜ message de bienvenue
│ 🚪 .goodbye on/off ➜ message d'au revoir
╰───────────────

╭─〔 👥 GROUPE 〕
│ 📊 .rapport ➜ rapport du groupe
│ ⚠️ .warn ➜ avertir un membre
│ ⚠️ .warn3 on/off ➜ expulser après 3 avertissements
│ ⚠️ .warn10 on/off ➜ expulser après 10 avertissements
│ 💚 .unwarn ➜ retirer un avertissement
│ 📋 .listwarn ➜ liste des avertissements
│ ♻️ .resetwarn ➜ effacer tous les avertissements
│ 👢 .kick ➜ retirer un membre du groupe
│ ➕ .add ➜ ajouter un membre au groupe
│ ⬆️ .promote ➜ mettre un membre admin
│ ⬇️ .demote ➜ retirer un admin
│ 🏷️ .tagall ➜ mentionner tout le monde
│ 🙈 .hidetag ➜ mentionner sans montrer les noms
│ 🗑️ .delete ➜ supprimer un message du bot
│ 🔒 .close ➜ fermer le groupe, admins seulement
│ 🔓 .open ➜ ouvrir le groupe à tout le monde
│ 🔗 .linkgroup ➜ lien d'invitation du groupe
│ 📩 .invite ➜ inviter quelqu'un dans le groupe
│ 📛 .setname ➜ changer le nom du groupe
│ 📝 .setdesc ➜ changer la description du groupe
│ 🖼️ .setppgroup ➜ changer la photo du groupe
╰───────────────

╭─〔 🎨 STICKER & IMAGE 〕
│ 🖼️ .sticker ➜ créer un sticker avec une image
│ ✨ .s ➜ créer un sticker, raccourci
│ 🔤 .attp ➜ sticker texte en couleur
│ 💬 .ttp ➜ sticker texte simple
│ 🖼️ .toimg ➜ transformer un sticker en image
│ 🎭 .emojimix ➜ mélanger 2 emojis en sticker
╰───────────────

╭─〔 💾 SAUVEGARDE 〕
│ 💾 .save ➜ sauvegarder un message
│ 📂 .getsave ➜ récupérer le message sauvegardé
│ 💬 .quoted ➜ voir le message cité
│ ↪️ .forward ➜ transférer un message
╰───────────────

╭─〔 👑 OWNER 〕
│ 🔒 .self ➜ seulement toi peux utiliser le bot
│ 🌍 .public ➜ tout le monde peut utiliser le bot
│ ⚙️ .settings ➜ voir tes réglages du bot
│ 🚫 .block ➜ bloquer un numéro
│ ✅ .unblock ➜ débloquer un numéro
│ 📢 .broadcast ➜ envoyer un message à tous
│ 🔄 .restart ➜ redémarrer le bot
│ ⛔ .shutdown ➜ éteindre le bot
╰───────────────

${config.footer}`;
}

module.exports = { menu };
