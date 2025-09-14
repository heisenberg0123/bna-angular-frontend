export interface Job {
  id: number;
  reportId: number;
  scheduledDate: string; // ISO string or Date
  done: boolean;
}
