module.exports = class Knex {
    constructor(client) {
        this.client = client;
        this.config = client.config;
    }

    table (tableName) {
        return this.knex(tableName);
    }

    hasTable (tableName) {
        return this.knex.schema.hasTable(tableName);
    }

    async loadDatabase () {
        this.knex = require('knex')(this.config.database);
    }

    async dropColumn (tableName, columnName) {
        const hasColumn = await this.knex.schema.hasColumn(tableName, columnName);
        if (!hasColumn) return;

        return this.knex.schema.table(tableName, table => {
            table.dropColumn(columnName);
        });
    }

    async upColumn (tableName, columnName, columnType, length) {
        const hasColumn = await this.knex.schema.hasColumn(tableName, columnName);
        if (hasColumn) return;

        if (columnType === 'string') {
            return this.knex.schema.table(tableName, table => {
                table.string(columnName, length);
            });
        }
        else if (columnType === 'integer') {
            return this.knex.schema.table(tableName, table => {
                table.integer(columnName);
            });
        }
        else if (columnType === 'bigInteger') {
            return this.knex.schema.table(tableName, table => {
                table.bigInteger(columnName);
            });
        }
        else if (columnType === 'boolean') {
            return this.knex.schema.table(tableName, table => {
                table.boolean(columnName).defaultTo(false);
            });
        }
        else if (columnType === 'json') {
            return this.knex.schema.table(tableName, table => {
                table.json(columnName);
            });
        }
    }

    async deleteTable (tableName, ...args) {
        const base = await this.knex.table(tableName).select().where(...args);
        if (base[0]) await this.knex.table(tableName).delete().where(...args);
    }
}
