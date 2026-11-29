module.exports = class MessageFormatter {
    constructor(client) {
        this.client = client;
        this.config = client.config;
    }

    custom (message, prefix = null) {
        return (prefix ? prefix + ' ' : '') + message;
    }

    success (message) { return this.custom(message, this.client.emojiSuccess); }
    error (message) { return this.custom(message, this.client.emojiError); }

    question (customIdSuccess, emojiSuccess, customIdError, emojiError) {
        return [{
            type: 1,
            components: [
                { custom_id: customIdSuccess, style: 2, emoji: emojiSuccess, type: 2 },
                { custom_id: customIdError, style: 2, emoji: emojiError, type: 2 }
            ]
        }];
    }

    pages = (customIdLeft, customIdMiddle, customIdRight, label, page, pages, off = false) => {
        return [{
            type: 1,
            components: [
                { custom_id: customIdLeft, style: 2, emoji: '⬅️', type: 2, disabled: page === 1 || off },
                { custom_id: customIdMiddle, style: 3, label: label, type: 2, disabled: true },
                { custom_id: customIdRight, style: 2, emoji: '➡️', type: 2, disabled: page === pages || off }
            ]
        }];
    }
}
