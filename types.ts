export type ApplicationState =
  | 'suggested'
  | 'applied'
  | 'interviewing'
  | 'offer'
  | 'rejected';

export interface Application {
  id: string;
  user_id: string;
  company: string;
  role: string;
  link: string | null;
  contact_person: string | null;
  note: string | null;
  state: ApplicationState | string;
  percentage_from: number | null;
  percentage_to: number | null;
  created_at: string;
  updated_at: string;
}

export const APPLICATION_STATES: ApplicationState[] = [
  'suggested',
  'applied',
  'interviewing',
  'offer',
  'rejected',
];
