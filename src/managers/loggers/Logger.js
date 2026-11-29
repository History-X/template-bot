const colors = require('../utils/Colors');
const formatDate = require('../utils/FormatDate');
const { inspect } = require("node:util");

module.exports = class Logger {
    log = (content, type = "log") => {
        const timestamp = colors.muted(`[${formatDate()}] :`);
        switch (type) {
            case "log": {
                return console.log(`${timestamp} ${colors.label(type.toUpperCase())} ${colors.text(content)}`);
            }
            case "warn": {
                return console.log(`${timestamp} ${colors.warning(type.toUpperCase())} ${colors.text(content)}`);
            }
            case "error": {
                return console.log(`${timestamp} ${colors.error(type.toUpperCase())} ${colors.error(content)}`);
            }
            case "debug": {
                return console.log(`${timestamp} ${colors.frame(type.toUpperCase())} ${colors.text(content)}`);
            }
            case "cmd": {
                return console.log(`${timestamp} ${colors.accent(type.toUpperCase())} ${colors.text(content)}`);
            }
            case "ready": {
                console.log(colors.frame("—————————————————————————————————"));
                console.log(`${timestamp} ${colors.accent(type.toUpperCase())} ${colors.text(content)}`);
                return console.log(colors.frame("—————————————————————————————————"));
            }
            case "lang": {
                return console.log(`${timestamp} ${colors.label(type.toUpperCase())} ${colors.text(content)}`);
            }
            default:
                throw new Error(
                    "Logger type must be either warn, debug, log, ready, cmd or error."
                );
        }
    };

    warn = (...args) => this.log(...args, "warn");

    error = (error, context = "") => {
        const details = typeof error === "string" ? error : inspect(error);
        return this.log(`${context ? `[${context}] ` : ""}${details}`, "error");
    };

    debug = (...args) => this.log(...args, "debug");

    cmd = (...args) => this.log(...args, "cmd");


    ready = (...args) => this.log(...args, "ready");

    lang = (...args) => this.log(...args, "lang");

}
