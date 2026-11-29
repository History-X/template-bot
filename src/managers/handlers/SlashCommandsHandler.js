const { Collection, PermissionsBitField, REST, Routes } = require("discord.js");
const findJavaScriptFiles = require('../utils/FindJavaScriptFiles');
const path = require('path');
const colors = require('../utils/Colors');

module.exports = class SlashCommandsHandler {
    constructor(client) {
        this.client = client;
        this.utils = client.functions;
        this.slashCommands = new Collection();
    }

    getSlashCommand (command) {
        return this.slashCommands.get(command);
    }

    slash (command) {
        command.user_permissions.forEach((p, i) => {
            command.user_permissions[i] = PermissionsBitField.Flags[p];
        });
        const bit = command.user_permissions.reduce((a, b) => a | b, 0n).toString();
        return {
            name: command.name,
            name_localizations: command.name_localizations,
            description: command.description,
            description_localizations: command.description_localizations,
            type: command.type,
            dm_permission: command.dm_permission,
            default_member_permissions: bit !== "0" ? bit : null,
            options: command.options,
        };
    }

    async createSlashCommand (arrayOfSlashCommands, arrayOfSlashCommandsOwner) {
        if (this.client.token === process.env.DEV_TOKEN) {
            const guild = this.client.guilds.cache.get(this.client.config["system"]["serverTestId"]);
            if (!guild) return this.client.logger.error('Impossible de trouver le serveur ' + this.client.config["system"]["serverTestId"] + ' !');

            const rest = new REST({ version: '10' }).setToken(process.env.DEV_TOKEN);
            if (arrayOfSlashCommandsOwner.length !== 0) {
                this.slashCommandsArray = arrayOfSlashCommands.concat(arrayOfSlashCommandsOwner);
            } else {
                this.slashCommandsArray = arrayOfSlashCommands;
            }

            await (async () => {
                try {
                    console.log(colors.accent('Début implémentation des commandes slashs du serveur !'));
                    await rest.put(
                        Routes.applicationGuildCommands(this.client.user.id, guild.id),
                        { body: this.slashCommandsArray }
                    );
                    console.log(colors.accent('Toutes les commandes slashs du serveur sont prêtes !'));
                    console.log(colors.frame("—————————————————————————————————"));
                } catch (error) {
                    this.client.logger.error(error);
                }
            })();
        } else if (this.client.token === process.env.TOKEN) {
            const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
            await (async () => {
                try {
                    console.log(colors.accent('Début implémentation des commandes slashs globales !'));
                    await rest.put(
                        Routes.applicationCommands(this.client.user.id),
                        { body: arrayOfSlashCommands }
                    );
                    console.log(colors.accent('Toutes les commandes slashs globales sont prêtes !'));
                    console.log(colors.frame("—————————————————————————————————"));
                } catch (error) {
                    this.client.logger.error(error);
                }
            })();

            if (arrayOfSlashCommandsOwner.length !== 0) {
                const guildOwner = this.client.guilds.cache.get(this.client.config["system"]["serverOwnerId"]);
                if (!guildOwner) return this.client.logger.error('Impossible de trouver le serveur ' + this.client.config["system"]["serverOwnerId"] + ' !');

                await (async () => {
                    try {
                        await rest.put(
                            Routes.applicationGuildCommands(this.client.user.id, guildOwner.id),
                            { body: arrayOfSlashCommandsOwner }
                        );
                    } catch (error) {
                        this.client.logger.error(error);
                    }
                })();
            }
        }
    }

    async loadSlashCommands () {
        const commandsPath = path.join(__dirname, '../../slashCommands');
        const files = await findJavaScriptFiles(commandsPath);

        this.client.logger.log(files.length + ' ' + (files.length > 1 ? 'slash commandes ont été chargées' : 'slash commande a été chargée') + ' !');
        const arrayOfSlashCommands = [];
        const arrayOfSlashCommandsOwner = [];

        for (const file of files) {
            let description = null;
            let changeDescription = false;
            try {
                const FileClass = require(file);
                const fileInstance = new FileClass(this);

                if (fileInstance.disableSlash) continue;
                if (fileInstance.type === 2 || fileInstance.type === 3) {
                    description = fileInstance.description;
                    fileInstance.description = null;
                    changeDescription = true;
                }

                if (fileInstance.ownerOnly) {
                    arrayOfSlashCommandsOwner.push(this.slash(fileInstance));
                } else {
                    arrayOfSlashCommands.push(this.slash(fileInstance));
                }

                if (changeDescription) fileInstance.description = description;
                this.slashCommands.set(fileInstance.name, fileInstance);
            } catch (error) {
                this.client.logger.error(error, 'Chargement de la commande slash ' + file);
            }
        }

        this.client.once('clientReady', async () => {
            if (process.env.DEPLOY_SLASH === 'true') await this.createSlashCommand(arrayOfSlashCommands, arrayOfSlashCommandsOwner);

            const rows = [
                { label: 'Nom du bot', value: this.client.user.displayName },
                { label: 'Utilisateurs', value: this.utils.numberWithSpaces(this.client.guilds.cache.map(guild => guild.memberCount).reduce((p, c) => p + c, 0)) },
                { label: 'Serveurs', value: String(this.client.guilds.cache.size) },
                { label: 'Statut', value: 'Prêt', color: colors.accent }
            ];
            const length = Math.max(40, ...rows.map(row => ('-->  ' + row.label + ' : ' + row.value).length + 2));
            const separator = colors.frame('╟' + '─'.repeat(length - 2) + '╢');
            const lines = rows.map(row => {
                const label = '-->  ' + row.label + ' : ';
                const padding = ' '.repeat(length - label.length - row.value.length - 2);
                return colors.frame('║') + colors.label(label) +
                    (row.color || colors.text)(row.value) + padding + colors.frame('║');
            });
            console.log('\n        ' + [
                colors.frame('╔' + '═'.repeat(length - 2) + '╗'),
                lines.join('\n        ' + separator + '\n        '),
                colors.frame('╚' + '═'.repeat(length - 2) + '╝')
            ].join('\n        '));
        });
    }
}
