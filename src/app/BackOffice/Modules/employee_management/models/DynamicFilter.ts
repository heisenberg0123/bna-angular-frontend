interface DynamicFilter {
  attribute: string;
  type: string;
  value: any;         // for single-value filters
  value2?: any;       // for 'between' filters
}
