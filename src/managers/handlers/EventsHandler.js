const { Collection } = require("discord.js");
const findJavaScriptFiles = require('../utils/FindJavaScriptFiles');
const path = require('path');

module.exports = class EventsHandler {
    constructor(client) {
        this.client = client
        this.events = new Collection()
    }

    async loadEvents () {
        const files = await findJavaScriptFiles(path.join(__dirname, '../../events'));

        if (files.length <= 0) return this.client.logger.error('Aucun event trouvé !');
        this.client.logger.log(`${files.length} ${files.length>1?'event ont été chargés':'event a été chargé'} !`);

        for (const file of files) {
            if (file.split(path.sep).pop().startsWith('_')) continue

            const fileClass = require(file);
            const fileInstance = new fileClass(this.client);
            if (fileInstance.rest) {
                this.client.rest.on(fileInstance.name, fileInstance.handle.bind(fileInstance));
            }
            else {
                this.client.on(fileInstance.name, fileInstance.handle.bind(fileInstance));
            }
            this.events.set(fileInstance.name, fileInstance);
        }
    }
}
