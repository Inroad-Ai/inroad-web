import type { FounderContact } from "@/lib/api-client/client";

import type { Subject } from "./ReminderDialog";

/** The people a founder writes to, as something a reminder can be about. */
export const contactSubjects = (contacts: FounderContact[]): Subject[] =>
  contacts.map((contact) => ({
    value: contact.person_id,
    label: `${contact.name}, ${contact.customer.name}`,
    about: { person_id: contact.person_id },
  }));
