const cron = require('node-cron');
const performBackup = require('./backup');
const { sendUpdateEmail } = require('./emails/upcomingEmailHandler');
const moment = require('moment');
const { findUpcomingAwards, findUpcomingTraining, findOutstandingDocuments, findUpcomingBirthdays } = require('../controllers/volunteerController');
const mailingListController = require('../controllers/mailingListController');

let backupTask = cron.schedule('0 0 * * *', async () => {// Run every day at midnight
    await performBackup(process.env.CONNECTION_URL);
});

let updateEmailTask = cron.schedule('0 0 * * *', async () => { // Run every day at midnight
    // Get Mailing List - email and name
    const mailList = await mailingListController.findAll()
    if (process.env.SOURCE_EMAIL === undefined) {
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

                const upcomingAwards = await findUpcomingAwards(upcomingDays)
                let noOfAwards = 0
                upcomingAwards.forEach(volunteer => {
                    if (volunteer.upcomingAwards.length > 0 || volunteer.awardsNotGiven.length > 0) {
                        noOfAwards += 1
                    }
                })

                const upcomingTraining = await findUpcomingTraining(upcomingDays)
                let noOfTraining = 0
                upcomingTraining.forEach(volunteer => {
                    if (volunteer.missingTraining.length > 0 || volunteer.overdueTraining.length > 0) {
                        noOfTraining += 1
                    }
                })

                const outstandingDocument = await findOutstandingDocuments()
                let noOfDocuments = 0
                outstandingDocument.forEach(volunteer => {
                    if (volunteer.outstandingDocuments.length > 0 || volunteer.missingDocuments.length > 0) {
                        noOfDocuments += 1
                    }
                })

                // Birthdays
                const upcomingBirthdays = await findUpcomingBirthdays(upcomingDays);
                const noOfBirthdays = upcomingBirthdays.length;

                mail.lastSent = currentDate
                await mail.save()

                console.log(`Sending email to ${name}`)
                await sendUpdateEmail(name, emailAddress, upcomingDays, noOfAwards, noOfTraining, noOfDocuments, noOfBirthdays, process.env.SOURCE_EMAIL);
            } else {
                console.log(`User ${name} has already been sent an email in the last ${frequency} days on ${lastSent}`)
            }
        } else {
            console.log(`User ${name} is not subscribed to emails`)
        }
    })
});

module.exports = {
    startBackup: () => {
        backupTask.start()
    },
    startEmailTask: () => {
        updateEmailTask.start()
    }
};