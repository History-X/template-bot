const Bot = require("./src/managers/Bot.js");
const { GatewayIntentBits, Partials } = require("discord.js");

const client = new Bot({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ],
    partials: [
        Partials.User,
        Partials.Channel,
        Partials.GuildMember,
        Partials.ThreadMember
    ],
    allowedMentions: {parse: ['users', 'roles']},
    presence: {
        status: 'invisible'
    }
});

process.on("unhandledRejection", (reason) => {
    client.logger.error(reason, 'AntiCrash / unhandledRejection');
});
process.on("uncaughtException", (err, origin) => {
    client.logger.error(err, `AntiCrash / uncaughtException / ${origin}`);
});

client.start().catch((err) => {
    client.logger.error(err, 'Échec du démarrage');
});
