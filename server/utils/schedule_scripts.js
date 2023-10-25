const cron = require('node-cron');
const performBackup = require('./backup');
const { sendUpdateEmail } = require('./email');
const moment = require('moment');
const { findUpcomingAwards, findUpcomingTraining, findOutstandingDocuments, findUpcomingBirthdays } = require('../controllers/volunteerController');
const mailingListController = require('../controllers/mailingListController');

let backupTask = cron.schedule('* * * * *', async () => { // Run every hour
    await performBackup(process.env.CONNECTION_URL);
});

let updateEmailTask = cron.schedule('* * * * *', async () => { // Run every minute
    // Get Mailing List - email and name
    const mailList = await mailingListController.findAll()

    mailList.forEach(async (mail) => {
        const { name, emailAddress, upcomingDays, lastSent, frequency, subscribed } = mail
        if (subscribed) {
            const lastSentDate = moment(lastSent);
            const currentDate = moment();

            const daysSinceLastSent = currentDate.diff(lastSentDate, 'days');
            console.log(daysSinceLastSent)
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

                await sendUpdateEmail(name, emailAddress, upcomingDays, noOfAwards, noOfTraining, noOfDocuments, noOfBirthdays);
            } else {
                console.log('Not time to send email yet')
            }
        }
    })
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