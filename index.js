const { Client, GatewayIntentBits } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates
  ]
});

const voiceTimes = new Map(); // userId -> joinTime

client.once('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on('voiceStateUpdate', async (oldState, newState) => {
  const userId = newState.id;

  // เข้า voice
  if (!oldState.channel && newState.channel) {
    voiceTimes.set(userId, Date.now());
  }

  // ออก voice
  if (oldState.channel && !newState.channel) {
    voiceTimes.delete(userId);
  }

  // อัปเดตชื่อห้อง
  if (newState.channel) {
    updateChannelName(newState.channel);
  }
});

async function updateChannelName(channel) {
  const members = channel.members;
  if (members.size === 0) return;

  let longest = 0;

  for (const [id, member] of members) {
    if (voiceTimes.has(id)) {
      const time = Date.now() - voiceTimes.get(id);
      if (time > longest) longest = time;
    }
  }

  const minutes = Math.floor(longest / 60000);
  const seconds = Math.floor((longest % 60000) / 1000);

  const name = `⏱ ${minutes}m ${seconds}s`;

  try {
    if (channel.name !== name) {
      await channel.setName(name);
    }
  } catch (e) {
    console.log("❌ เปลี่ยนชื่อห้องไม่ได้:", e.message);
  }
}

client.login(process.env.TOKEN);
