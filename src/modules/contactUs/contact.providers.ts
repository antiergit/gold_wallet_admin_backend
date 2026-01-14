import { CONTACT_US_REPOSITORY} from "src/constants";

import ContactUs from "src/common/databases/mysql/entities/contact_us.entity";

export const contactProvider = [
    {
        provide: CONTACT_US_REPOSITORY,
        useValue: ContactUs,
    },
  ];