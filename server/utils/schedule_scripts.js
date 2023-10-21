const cron = require('node-cron');
const performBackup = require('./backup');
const sendUpdateEmail = require('./email');

let backupTask = cron.schedule('* * * * *', async () => { // Run every hour
  await performBackup(process.env.CONNECTION_URL);
});

let updateEmailTask = cron.schedule('* * * * *', async () => { // Run every hour
  await sendUpdateEmail();
});

// Configurate AWS
// Set up template - createtemplateemail api - https://htmlemail.io/inline/ this can be used to update the template to what is required
// Call API - can redux be used or just normal fetch
// Update template with new information
// Send template email to number of users - where is the mailing list stored. 

//  https://www.getvero.com/templates/product-summary/ - MJML Template

module.exports = { 
  startBackup: () => {
    backupTask.start()
  },
  startEmailTask: () => {
    updateEmailTask.start()
  }
};