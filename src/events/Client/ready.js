const Events = require('../../managers/structures/Events');

module.exports = class Ready extends Events {
    constructor(client) {
        super(client, 'clientReady');
    }

    async handle () {
        this.logger.ready(this.client.user.displayName + ' est connecté !');
        await this.client.user.setStatus('online');
        await this.client.user.setActivity(this.config["system"]["status"], { type: 3 });
    }
}
