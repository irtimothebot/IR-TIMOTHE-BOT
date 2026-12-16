const config = require("./config");
const { getGroup, save } = require("./database");

function limit(settings) { return settings.warn3 ? 3 : 10; }

async function addWarn(sock, jid, target, reason, by) {
  const group = getGroup(jid);
  if (!group.warns[target]) group.warns[target] = [];
  group.warns[target].push(reason);
  group.stats.warns++;
  save();
  const count = group.warns[target].length;
  const max = limit(group.settings);
  const num = target.split("@")[0];
  await sock.sendMessage(jid, {
    text: `╭━━━〔 ⚠️ AVERTISSEMENT 〕━━━╮\n┃ 👤 Membre : @${num}\n┃ 📝 Raison : ${reason}\n┃ ⚠️ Warns : ${count}/${max}\n┃ 👢 À ${max} warns : retrait direct\n┃ 👑 Donné par : ${by}\n╰━━━━━━━━━━━━━━╯\n${config.footer}`,
    mentions: [target]
  });
  if (count >= max) {
    group.stats.kicked++;
    delete group.warns[target];
    save();
    await sock.groupParticipantsUpdate(jid, [target], "remove").catch(() => {});
    await sock.sendMessage(jid, {
      text: `╭━━━〔 👢 RETRAIT DIRECT 〕━━━╮\n┃ 👤 @${num} retiré du groupe\n┃ ⚠️ ${max} warns atteints\n┃ 📝 Dernière raison : ${reason}\n╰━━━━━━━━━━━━━━╯\n${config.footer}`,
      mentions: [target]
    });
  }
}

function listWarn(jid) {
  const group = getGroup(jid);
  const max = limit(group.settings);
  let lines = "";
  for (const [user, reasons] of Object.entries(group.warns)) {
    if (!reasons.length) continue;
    lines += `┃ 👤 @${user.split("@")[0]} : ${reasons.length}/${max}\n`;
    reasons.forEach((r, i) => { lines += `┃   ${i + 1}. ${r}\n`; });
  }
  if (!lines) lines = "┃ ✅ Aucun warn dans ce groupe\n";
  return `╭━━━〔 📋 LISTE DES WARNS 〕━━━╮\n${lines}╰━━━━━━━━━━━━━━╯\n${config.footer}`;
}

module.exports = { addWarn, listWarn, limit };
