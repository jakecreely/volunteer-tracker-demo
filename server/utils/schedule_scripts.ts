import cron from 'node-cron';
import moment from 'moment';

import { performBackup } from './backup';
import { sendUpdateEmail } from './emails/upcomingEmailHandler';
import { volunteerController } from '../controllers/volunteerController';
import { mailingListController } from '../controllers/mailingListController';

const backupTask = cron.schedule('0 0 * * *', async () => {// Run every day at midnight
    if (!process.env.CONNECTION_URL) {
        console.log("No connection URL specified")
        return
    }

    await performBackup(process.env.CONNECTION_URL);
});

const updateEmailTask = cron.schedule('0 0 * * *', async () => { // Run every day at midnight
    // Get Mailing List - email and name
    const mailList = await mailingListController.findAll()
    const sourceEmail = process.env.SOURCE_EMAIL
    if (sourceEmail === undefined) {
        console.log("No source email specified")
        return
    }

    mailList.forEach(async (mail) => {
        const { name, emailAddress, upcomingDays, lastSent, frequency, subscribed } = mail
        if (subscribed) {
            const lastSentDate = moment(lastSent);
            const currentDate = moment();
            const daysSinceLastSent = currentDate.diff(lastSentDate, 'days');
            if (daysSinceLastSent >= frequency) {

                const upcomingAwards = await volunteerController.findUpcomingAwards(upcomingDays)
                let noOfAwards = 0
                upcomingAwards.forEach(volunteer => {
                    if (volunteer.upcomingAwards.length > 0 || volunteer.awardsNotGiven.length > 0) {
                        noOfAwards += 1
                    }
                })

                const upcomingTraining = await volunteerController.findUpcomingTraining(upcomingDays)
                let noOfTraining = 0
                upcomingTraining.forEach(volunteer => {
                    if (volunteer.missingTraining.length > 0 || volunteer.overdueTraining.length > 0) {
                        noOfTraining += 1
                    }
                })

                const outstandingDocument = await volunteerController.findOutstandingDocuments()
                let noOfDocuments = 0
                outstandingDocument.forEach(volunteer => {
                    if (volunteer.outstandingDocuments.length > 0 || volunteer.missingDocuments.length > 0) {
                        noOfDocuments += 1
                    }
                })

                // Birthdays
                const upcomingBirthdays = await volunteerController.findUpcomingBirthdays(upcomingDays);
                const noOfBirthdays = upcomingBirthdays.length;

                mail.lastSent = currentDate.toDate()
                await mail.save()

                console.log(`Sending email to ${name}`)
                await sendUpdateEmail(name, emailAddress, upcomingDays, noOfAwards, noOfTraining, noOfDocuments, noOfBirthdays, sourceEmail);
            } else {
                console.log(`User ${name} has already been sent an email in the last ${frequency} days on ${lastSent}`)
            }
        } else {
            console.log(`User ${name} is not subscribed to emails`)
        }
    })
});

export const startBackup = () => {
    console.log("Backup Task Scheduled")
    backupTask.start()
}

export const startEmailTask = () => {
    console.log("Update Email Task Scheduled")
    updateEmailTask.start()
}