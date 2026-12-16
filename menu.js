const config = require("./config");

function menu() {
  return `╭━━━〔 🦁 IR TIMOTHE-BOT 👑 〕━━━╮
┃ 🤖 Le Bot Ultime sur WhatsApp
┃ 👑 Owner : Timothée
┃ ⚡ Préfixe : .
┃ 📋 Commandes : 72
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
│ 👁️ .autoread on/off
│ 💥 .reactall on/off
│ ❤️ .autoreact on/off
│ 🔐 .autoreactpv on/off
│ 🎧 .reactmedia on/off
│ 🔐 .reactmediapv on/off
│ ⌨️ .autotyping on/off
│ 🎙️ .autorecording on/off
│ 👀 .autoviewstatus on/off
│ 💖 .autoreactstatus on/off
│ 📲 .autostatus on/off
│ 💥 .statusreact on/off
│ 📝 .autobio on/off
│ 🗑️ .antidelete on/off
│ 👁️‍🗨️ .antiviewonce on/off
│ ✏️ .antiedit on/off
╰───────────────

╭─〔 🛡️ PROTECTIONS 〕
│ 📊 .protection
│ 🔗 .antilink on/off
│ 📺 .antichannel on/off
│ 📲 .antistatus on/off
│ 🤬 .antibadword on/off
│ 🏷️ .antitag on/off
│ 📢 .antispam on/off
│ 👋 .welcome on/off
│ 🚪 .goodbye on/off
╰───────────────

╭─〔 👥 GROUPE 〕
│ 📊 .rapport
│ ⚠️ .warn
│ ⚠️ .warn3 on/off
│ ⚠️ .warn10 on/off
│ 💚 .unwarn
│ 📋 .listwarn
│ ♻️ .resetwarn
│ 👢 .kick
│ ➕ .add
│ ⬆️ .promote
│ ⬇️ .demote
│ 🏷️ .tagall
│ 🙈 .hidetag
│ 🗑️ .delete
│ 🔒 .close
│ 🔓 .open
│ 🔗 .linkgroup
│ 📩 .invite
│ 📛 .setname
│ 📝 .setdesc
│ 🖼️ .setppgroup
╰───────────────

╭─〔 🎨 STICKER & IMAGE 〕
│ 🖼️ .sticker
│ ✨ .s
│ 🔤 .attp
│ 💬 .ttp
│ 🖼️ .toimg
│ 🎭 .emojimix
╰───────────────

╭─〔 💾 SAUVEGARDE 〕
│ 💾 .save
│ 📂 .getsave
│ 💬 .quoted
│ ↪️ .forward
╰───────────────

╭─〔 👑 OWNER 〕
│ 🔒 .self
│ 🌍 .public
│ ⚙️ .settings
│ 🚫 .block
│ ✅ .unblock
│ 📢 .broadcast
│ 🔄 .restart
│ ⛔ .shutdown
╰───────────────

${config.footer}`;
}

module.exports = { menu };
