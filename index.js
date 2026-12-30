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
require('./help')(client);
require('./autoresponse')(client);
require('./blacklist')(client);
require('./afk')(client);

client.once('ready', async () => {
  console.log(`[READY] Logged in as ${client.user.tag} (Prefix: ${config.PREFIX})`);
});

const botToken = process.env.DISCORD_TOKEN || process.env.TOKEN;
client.login(botToken);
