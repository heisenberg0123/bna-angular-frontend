export interface Report {
  id?: number;
  entityType: string;
  name: string;
  filters: any;
  groupBy: string;
  chartType: string;
  createdAt: Date;
  scheduledExport?:string;
}
