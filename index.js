const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const config = require('./config');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessageReactions
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});

client.activeGiveaways = new Collection();
client.serverVoices = new Collection();

// ================= REQUIRE CÁC TÍNH NĂNG CỦA BOT =================
require('./moderation')(client);
require('./giveaway')(client);
require('./voice')(client);
require('./fend')(client);
require('./stats')(client);
require('./addrole')(client);
require('./profile')(client);
require('./claimGa')(client);
require('./help')(client);
require('./autoresponse')(client);
require('./blacklist')(client);
require('./afk')(client);

// BỘ ĐỊNH TUYẾN LỆNH XACT (EVENT & GIVEAWAY)
const { handleActivityCommand, initActivityData } = require('./activity');


client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;

  const prefix = (config.PREFIX || 'x').toLowerCase();
  if (!message.content.toLowerCase().startsWith(prefix)) return;

  // Xử lý lệnh xact, xactev, xactga, xactxoa
  const isActivityCmd = await handleActivityCommand(message, {
    giveaways: client.activeGiveaways
  });
  if (isActivityCmd) return;
});

client.once('ready', async () => {
  console.log(`[READY] Logged in as ${client.user.tag} (Prefix: ${config.PREFIX})`);
  initActivityData();
});

const botToken = process.env.DISCORD_TOKEN || process.env.TOKEN;
client.login(botToken);