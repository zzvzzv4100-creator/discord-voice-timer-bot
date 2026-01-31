import { Client, GatewayIntentBits } from 'discord.js';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates
  ]
});

const timers = new Map(); // channelId -> startTime

client.once('clientReady', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on('voiceStateUpdate', async (oldState, newState) => {
  const channel = newState.channel;

  // มีคนเข้า voice
  if (!oldState.channel && channel) {
    if (!timers.has(channel.id)) {
      const start = Date.now();

      const interval = setInterval(async () => {
        const diff = Date.now() - start;
        const min = Math.floor(diff / 60000).toString().padStart(2, '0');
        const sec = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');

        try {
          await channel.setName(`⏱ ${min}:${sec}`);
        } catch (e) {
          console.log('Rename error:', e.message);
        }
      }, 1000);

      timers.set(channel.id, { start, interval });
    }
  }

  // ทุกคนออกจากห้อง
  if (oldState.channel && oldState.channel.members.size === 0) {
    const data = timers.get(oldState.channel.id);
    if (data) {
      clearInterval(data.interval);
      timers.delete(oldState.channel.id);

      try {
        await oldState.channel.setName('🎧 ห้องว่าง');
      } catch (e) {}
    }
  }
});

client.login(process.env.TOKEN);  if (members.size === 0) return;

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
