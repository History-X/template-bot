const { readdir } = require('node:fs/promises');
const path = require('node:path');

module.exports = async function findJavaScriptFiles(directory) {
    let entries;
    try {
        entries = await readdir(directory, { recursive: true, withFileTypes: true });
    } catch (error) {
        if (error.code === 'ENOENT') return [];
        throw error;
    }

    return entries
        .filter(entry => entry.isFile() && entry.name.toLowerCase().endsWith('.js'))
        .map(entry => path.resolve(entry.parentPath, entry.name))
        .sort();
};
