// Load the AWS SDK for Node.js
var AWS = require('aws-sdk');
// Set the region 
AWS.config.update({ region: 'eu-west-2' });

async function sendUpdateEmail() {
    // Create sendEmail params 
    // var params = {
    //     "Source": "cakecreely@gmail.com",
    //     "Template": "email-template",
    //     "Destination": {
    //         "ToAddresses": ["jakecreely@gmail.com"],
    //     },
    //     "TemplateData": "{ \"user\":\"Jake\"}"
    // }

    // Template Params
    // var params = {
    //     Destination: { /* required */
    //       CcAddresses: [],
    //       ToAddresses: [
    //         'jakecreely@gmail.com',
    //       ]
    //     },
    //     Source: 'cakecreely@gmail.com', /* required */
    //     Template: 'email-template-updated', /* required */
    //     TemplateData: '{ \"user\":\"Jake\", \"date\":\"14\", \"noOfAwards\":\"7\", \"noOfTraining\":\"2\", \"noOfDocuments\":\"5\" }',
    //     ReplyToAddresses: [],
    //   };

    // Example Template Paramas
    var params =
    {
        "Source": "Cake Creely <cakecreely@gmail.com>",
        "Template": "ExampleTemplate",
        "ConfigurationSetName": "configSet",
        "Destination": {
            "ToAddresses": ["jakecreely@gmail.com"]
        },
        "TemplateData": "{ \"name\":\"Alejandro\", \"favoriteanimal\": \"alligator\" }"
    }

    // Bulk Template Params
    // var params = {
    //     Destinations: [ /* required */
    //       {
    //         Destination: { /* required */
    //           CcAddresses: [],
    //           ToAddresses: [
    //             'jakecreely@gmail.com',
    //           ]
    //         },
    //         ReplacementTemplateData: '{ \"user\":\"Jake\", \"date\":\"14\", \"noOfAwards\":\"7\", \"noOfTraining\":\"2\", \"noOfDocuments\":\"5\" }'
    //     },
    //     ],
    //     Source: 'cakecreely@gmail.com', /* required */
    //     Template: 'email-template', /* required */
    //     DefaultTemplateData: '{ \"user\":\"Jake\", \"date\":\"14\", \"noOfAwards\":\"7\", \"noOfTraining\":\"2\", \"noOfDocuments\":\"5\" }',
    //     ReplyToAddresses: []
    //   };

    // var params = {
    //   Destination: { /* required */
    //     CcAddresses: [
    //     ],
    //     ToAddresses: [
    //       'jakecreely@gmail.com',
    //       /* more items */
    //     ]
    //   },
    //   Message: { /* required */
    //     Body: { /* required */
    //       Html: {
    //        Charset: "UTF-8",
    //        Data: "HTML_FORMAT_BODY"
    //       },
    //       Text: {
    //        Charset: "UTF-8",
    //        Data: "TEXT_FORMAT_BODY"
    //       }
    //      },
    //      Subject: {
    //       Charset: 'UTF-8',
    //       Data: 'Test email'
    //      }
    //     },
    //   Source: 'cakecreely@gmail.com', /* required */
    //   ReplyToAddresses: [],
    // };

    // Create the promise and SES service object
    var sendPromise = new AWS.SES().sendTemplatedEmail(params).promise();

    var getTemplatePromise = new AWS.SES().getTemplate({ TemplateName: 'ExampleTemplate' }).promise();

    getTemplatePromise.then(
        function (data) {
            console.log(data);
        }).catch(
            function (err) {
                console.error(err, err.stack);
            });

    // Handle promise's fulfilled/rejected states
    sendPromise.then(
        function (data) {
            console.log(data)
        }).catch(
            function (err) {
                console.error(err, err.stack);
            });
}

module.exports = sendUpdateEmail;