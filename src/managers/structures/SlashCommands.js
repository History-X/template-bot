module.exports = class SlashCommand {
    constructor(handler, opts = {}) {
        this.handler = handler;
        this.name = (opts.name || '');
        this.name_localizations = (opts.name_localizations || {});
        this.description = (opts.description || {});
        this.description_localizations = (opts.description_localizations || {});
        this.type = (opts.type || null);
        this.dm_permission = (opts.dm_permission || false);
        this.options = (opts.options || []);
        this.disableSlash = (opts.disableSlash || false);
        this.ownerOnly = (opts.ownerOnly || false);
        this.hiddenInHelp = (opts.hiddenInHelp || false);
        this.category = (opts.category || SlashCommand.Categories.Divers);
        this.user_permissions = (opts.user_permissions || []);
        this.bot_permissions = (opts.bot_permissions || []);
    }

    static get Categories () {
        return {
            Divers: { id: 1, name: "Divers", emoji: "⭐" },
            Admin: { id: 2, name: "Admin", emoji: "🔧" },
            Owner: { id: 100, name: "Propriétaire" },
            Hidden: { id: 101, name: "Caché" }
        };
    }

    get client () { return this.handler.client; }
    get config () { return this.client.config; }
}
