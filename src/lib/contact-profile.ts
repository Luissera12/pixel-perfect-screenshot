export type ContactOrigin = {
  platform: string | null;
  ad: string | null;
  campaign: string | null;
  adSet: string | null;
  url: string | null;
  enteredAt: string | null;
};

export type ContactCustomField = {
  id: string;
  name: string;
  value: string;
};

export type ContactProfile = {
  contactId: string;
  origin: ContactOrigin;
  notes: string;
  customFields: ContactCustomField[];
};
