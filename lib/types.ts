export type ProjectDTO = {
  id: string;
  name: string;
  organizer: string | null;
  members: string;
  category: string;
  promoType: string | null;
  status: string;
  startDate: string | null;
  endDate: string | null;
  timeLabel: string | null;
  address: string | null;
  region: string;
  country: string;
  note: string | null;
  images: string[];
  hidden: boolean;
  pending: boolean;
};
