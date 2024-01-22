import { SES } from "@aws-sdk/client-ses"
import moment from "moment";

import { EmailDocument } from "../../models/Email";
import { volunteerController } from "../../controllers/volunteerController";

export async function processEmailList(emailList: EmailDocument[], sourceEmail: string) {
    emailList.forEach(async (email) => {
        await processEmail(email, sourceEmail)
    })
}

async function processEmail(email: EmailDocument, sourceEmail: string) {
    const { name, emailAddress, upcomingDays, lastSent, frequency, subscribed } = email

    if (!subscribed) {
        console.log(`User ${name} is not subscribed to emails`)
        return
    }

    const lastSentDate = moment(lastSent);
    const currentDate = moment();
    const daysSinceLastSent = currentDate.diff(lastSentDate, 'days');

    if ((daysSinceLastSent >= frequency) || !lastSent) {

        const noOfAwards = await countUpcomingAwards(upcomingDays)
        const noOfTraining = await countUpcomingTraining(upcomingDays)
        const noOfDocuments = await countOutstandingDocuments()
        const noOfBirthdays = await countUpcomingBirthdays(upcomingDays)

        email.lastSent = currentDate.toDate()
        await email.save()

        console.log(`Sending email to ${name}`)
        await sendUpdateEmail(name, emailAddress, upcomingDays, noOfAwards, noOfTraining, noOfDocuments, noOfBirthdays, sourceEmail);
    } else {
        console.log(`User ${name} has already been sent an email in the last ${frequency} days on ${lastSent}`)
    }
}

async function countUpcomingAwards(upcomingDays: number) {
    const upcomingAwards = await volunteerController.findUpcomingAwards(upcomingDays)
    let noOfAwards = 0
    upcomingAwards.forEach(volunteer => {
        if (volunteer.upcomingAwards.length > 0 || volunteer.awardsNotGiven.length > 0) {
            noOfAwards += 1
        }
    })
    return noOfAwards
}

async function countUpcomingTraining(upcomingDays: number) {
    const upcomingTraining = await volunteerController.findUpcomingTraining(upcomingDays)
    let noOfTraining = 0
    upcomingTraining.forEach(volunteer => {
        if (volunteer.missingTraining.length > 0 || volunteer.overdueTraining.length > 0) {
            noOfTraining += 1
        }
    })
    return noOfTraining
}

async function countOutstandingDocuments() {
    const outstandingDocument = await volunteerController.findOutstandingDocuments()
    let noOfDocuments = 0
    outstandingDocument.forEach(volunteer => {
        if (volunteer.outstandingDocuments.length > 0 || volunteer.missingDocuments.length > 0) {
            noOfDocuments += 1
        }
    })
    return noOfDocuments
}

async function countUpcomingBirthdays(upcomingDays: number) {
    const upcomingBirthdays = await volunteerController.findUpcomingBirthdays(upcomingDays, false); // showArchived=false
    return upcomingBirthdays.length;
}

async function sendUpdateEmail(name: string, emailAddress: string, days: number, noOfAwards: number, noOfTraining: number, noOfDocuments: number, noOfBirthdays: number, sourceEmail: string) {
    const params = {
        "Source": `MH Volunteer Management System <${sourceEmail}>`,
        "Template": "mh-upcoming",
        "ConfigurationSetName": "configSet",
        "Destination": {
            "ToAddresses": [emailAddress]
        },
        "TemplateData": `{ \"user\":\"${name}\", \"date\":\"${days}\", \"noOfAwards\":\"${noOfAwards}\", \"noOfTraining\":\"${noOfTraining}\", \"noOfDocuments\":\"${noOfDocuments}\", \"noOfBirthdays\":\"${noOfBirthdays}\" }`
    }

    // Create the promise and SES service object
    const ses = new SES({ region: 'eu-west-2' })
    ses.sendTemplatedEmail(params)
        .then(() => console.log(`Email sent to ${name}`))
        .catch((err: Error) => console.error(err, err.stack))
}

async function sendBulkUpdateEmail(mailList: EmailDocument[], days: number, noOfAwards: number, noOfTraining: number, noOfDocuments: number, noOfBirthdays: number, sourceEmail: string) {
    const destinations = mailList.map((mail) => {
        return {
            "Destination": {
                "ToAddresses": [mail.emailAddress]
            },
            "ReplacementTemplateData": `{ \"user\":\"${mail.name}\", \"date\":\"${days}\", \"noOfAwards\":\"${noOfAwards}\", \"noOfTraining\":\"${noOfTraining}\", \"noOfDocuments\":\"${noOfDocuments}\",  \"noOfBirthdays\":\"${noOfBirthdays}\" }`
        }
    })

    const params = {
        "Source": `MH Volunteer Management System <${sourceEmail}>`,
        "ConfigurationSetName": "configSet",
        "Template": "mh-upcoming",
        "Destinations": destinations,
        "DefaultTemplateData": `{ \"user\":\"User\", \"date\":\"${days}\", \"noOfAwards\":\"${noOfAwards}\", \"noOfTraining\":\"${noOfTraining}\", \"noOfDocuments\":\"${noOfDocuments}\",  \"noOfBirthdays\":\"${noOfBirthdays}\" }`,
    }

    // Create the promise and SES service object
    const ses = new SES({ region: 'eu-west-2' });
    ses.sendBulkTemplatedEmail(params)
        .then(() => console.log(`Email sent to ${mailList.length} users`))
        .catch((err: Error) => console.error(err, err.stack))
}