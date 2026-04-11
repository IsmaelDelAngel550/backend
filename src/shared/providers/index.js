/**
 * Shared providers index.
 * Re-exports all injectable providers.
 */

const databaseProvider = require('./database.provider');
const storageProvider = require('./storage.provider');

module.exports = { databaseProvider, storageProvider };
