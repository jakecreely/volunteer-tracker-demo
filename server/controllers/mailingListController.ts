import { Email, EmailDocument } from '../models/Email';

type MailingListControllerType = {
    findAll: () => Promise<EmailDocument[]>;
}

/**
 * Retrieves all emails from the mailing list.
 * @returns A promise that resolves to an array of emails.
 */
const findAll = async function (): Promise<EmailDocument[]> {
    const mailingList = await Email.find({}).sort({ name: 1 }).exec();
    return mailingList;
};

export const mailingListController: MailingListControllerType = {
    findAll
}
