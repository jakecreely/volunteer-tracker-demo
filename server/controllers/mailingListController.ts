import { Email, IEmail } from '../models/Email';

type MailingListControllerType = {
    findAll: () => Promise<IEmail[]>;
}

const findAll = async function (): Promise<IEmail[]> {
    try {
        let mailingList = await Email.find({}).sort({ name: 1 }).exec();
        return mailingList;
    } catch (err) {
        throw err;
    }
};

export const mailingListController: MailingListControllerType = {
    findAll
}
