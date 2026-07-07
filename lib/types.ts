export type ProjectDTO = {
  id: string;
  name: string;
  organizer: string | null;
  members: string;
  category: string;
  status: string;
  timeLabel: string | null;
  address: string | null;
  region: string;
  country: string;
  note: string | null;
  images: string[];
};
