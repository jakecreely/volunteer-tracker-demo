import { SES } from "@aws-sdk/client-ses"
import { EmailDocument } from "../../models/Email";

export async function sendBulkUpdateEmail(mailList: EmailDocument[], days: number, noOfAwards: number, noOfTraining: number, noOfDocuments: number, noOfBirthdays: number, sourceEmail: string) {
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

export async function sendUpdateEmail(name: string, emailAddress: string, days: number, noOfAwards: number, noOfTraining: number, noOfDocuments: number, noOfBirthdays: number, sourceEmail: string) {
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