import cron from 'node-cron';

import { processDatabaseBackup } from './backup';
import { processEmailList } from './emails/upcomingEmailHandler';
import { mailingListController } from '../controllers/mailingListController';

const backupDatabaseTask = cron.schedule('0 0 * * *', async () => {// Run every day at midnight
    try {
        const connectionUrl = process.env.CONNECTION_URL

        if (!connectionUrl) {
            console.log("No connection URL specified")
            return
        }
    
        await processDatabaseBackup(connectionUrl);
    } catch (error) {
        console.error("Error in backupDatabaseTask:", error)
        // TODO: Add monitoring
    }
});

const sendUpdateEmailTask = cron.schedule('0 0 * * *', async () => { // Run every day at midnight
    try {
        const emailList = await mailingListController.findAll()
        const sourceEmail = process.env.SOURCE_EMAIL
    
        if (!sourceEmail) {
            console.log("No source email specified")
            return
        }
    
        await processEmailList(emailList, sourceEmail)
    } catch (error) {
        console.error("Error in sendUpdateEmailTask:", error)
    }
});

export const startBackup = () => {
    console.log("Backup Task Scheduled")
    backupDatabaseTask.start()
}

export const startEmailTask = () => {
    console.log("Update Email Task Scheduled")
    sendUpdateEmailTask.start()
}