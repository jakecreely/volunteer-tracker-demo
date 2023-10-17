const cron = require('node-cron');
const performBackup = require('./backup');

let backupTask = cron.schedule('0 0 * * *', async () => {// Run every day at midnight
  await performBackup(process.env.CONNECTION_URL);
});

module.exports = { startBackup: () => {
    backupTask.start()
}};