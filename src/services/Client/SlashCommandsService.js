const SlashCommands = require('../../managers/structures/SlashCommands');
const CommandContext = require('../../managers/CommandContext');
const { PermissionsBitField } = require('discord.js');

module.exports = class SlashCommandsService {
    constructor(event) {
        this.client = event.client;
        this.slashLogger = event.slashLogger;
        this.config = event.config;
        this.messageFormatter = event.messageFormatter;
    }

    async handle (inter) {
        if (!inter.isChatInputCommand()) return;

        if (inter.channel.type === 1) return inter.reply({ content: this.messageFormatter.error("Non disponible en message privé !"), ephemeral: true });

        if (!inter.channel.permissionsFor(this.client.user.id)?.has(PermissionsBitField.Flags.ViewChannel))
            return inter.reply({ content: this.messageFormatter.error("J'ai besoin de la permission `ViewChannel` !"), ephemeral: true });

        if (inter.channel.type === 0 && !inter.channel.permissionsFor(this.client.user.id)?.has(PermissionsBitField.Flags.SendMessages))
            return inter.reply({ content: this.messageFormatter.error("J'ai besoin de la permission `SendMessages` !"), ephemeral: true });

        if ((inter.channel.type === 11 || inter.channel.type === 12) && !inter.channel.permissionsFor(this.client.user.id)?.has(PermissionsBitField.Flags.SendMessagesInThreads))
            return inter.reply({ content: this.messageFormatter.error("J'ai besoin de la permission `SendMessagesInThreads` !"), ephemeral: true });

        const slashCmd = this.client.slashCommandsHandler.getSlashCommand(inter.commandName);
        if (slashCmd) {
            if (slashCmd.category.id === SlashCommands.Categories.Owner.id && !this.config["devId"].includes(inter.user.id))
                return inter.reply({ content: this.messageFormatter.error("Vous n'êtes pas autorisé à faire cette commande !"), ephemeral: true });

            const me = await inter.guild.members.fetch(this.client.user.id);
            if (slashCmd.bot_permissions.length > 0 && !slashCmd.bot_permissions.every(p => me.permissions.has(p)))
                return inter.reply({ content: this.messageFormatter.error("J'ai besoin des permissions " + '`' + slashCmd.bot_permissions.join("`, `") + '`' + ' !') });

            const ctx = new CommandContext(this.client, slashCmd, inter);
            slashCmd.run(ctx).catch((err) => {
                this.client.logger.error(err, 'Commande /' + inter.commandName);
                ctx.send({
                    content: this.messageFormatter.error("Une erreur est survenue lors de l'exécution de la commande ! Le problème a été remonté à l'équipe de développement."),
                    ephemeral: true
                }).catch(() => null);
            });

            this.slashLogger.slashCommand(inter);
        }
    }
}
