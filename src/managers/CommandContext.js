module.exports = class CommandContext {
    constructor(client, command, interaction) {
        this.client = client;
        this.command = command;
        this.inter = interaction;
        this.options = interaction.options;
    }

    get config () { return this.client.config; }
    get database () { return this.client.database; }
    get utils () { return this.client.functions; }
    get messageFormatter () { return this.client.messageFormatter; }
    get emojiSuccess () { return this.client.emojiSuccess; }
    get emojiError () { return this.client.emojiError; }
    get guild () { return this.inter.guild; }
    get me () { return this.guild.members.me; }
    get user () { return this.member.user; }
    get member () { return this.inter.member; }
    get channel () { return this.inter.channel; }

    getMember (memberId) { return this.guild.members.cache.get(memberId); }
    getChannel (channelId) { return this.guild.channels.cache.get(channelId); }
    getRole (roleId) { return this.guild.roles.cache.get(roleId); }
    getGuild (guildId) { return this.client.guilds.cache.get(guildId); }

    async send (content) {
        if (!this.inter) return this.channel?.send(content);

        const options = typeof content === 'string'
            ? { content, ephemeral: this.inter.ephemeral ?? true }
            : { ...content };

        if (this.inter.deferred && !this.inter.replied) {
            // La visibilité a déjà été fixée lors du deferReply().
            delete options.ephemeral;
            return this.inter.editReply(options);
        }

        if (this.inter.replied) {
            if (options.ephemeral === undefined && options.flags === undefined) {
                options.ephemeral = this.inter.ephemeral ?? false;
            }
            return this.inter.followUp(options);
        }

        await this.inter.reply(options);
        return this.inter.fetchReply();
    }

    success (content) { return this.send(this.messageFormatter.success(content)); }
    error (content) { return this.send(this.messageFormatter.error(content)); }
}
