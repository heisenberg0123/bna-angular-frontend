import { Component, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { SupplierService, Supplier } from '../services/supplier.service';
import Chart from 'chart.js/auto';
import { Report } from '../../employee_management/models/reports.model';
import { Router } from '@angular/router';
import { ReportStateService } from '../../employee_management/services/report-state.service';
import { StorageService } from 'src/app/auth-services/storage-service/storage.service';

interface DynamicFilter {
  attribute: string;
  type: string;
  value: any;
  value2?: any;
}

@Component({
  selector: 'app-suppliers-list',
  templateUrl: './suppliers-list.component.html',
  styleUrls: ['./suppliers-list.component.css']
})
export class SuppliersListComponent implements OnInit, AfterViewInit {
  suppliers: Supplier[] = [];
  filteredSuppliers: Supplier[] = [];
  dynamicFilters: DynamicFilter[] = [];
  showTable = false;
reportName: string = '';
isSavingReport: boolean = false;

  filterableAttributes = [
    { name: 'id', label: 'ID', type: 'number' },
    { name: 'name', label: 'Name', type: 'string' },
    { name: 'contract_person', label: 'Contract Person', type: 'string' },
    { name: 'phone', label: 'Phone', type: 'string' },
    { name: 'email', label: 'Email', type: 'string' }
  ];

  chartTypes: string[] = ['bar', 'pie', 'line'];
  selectedChartType: string = 'bar';
  @ViewChild('supplierChart') supplierChartRef!: ElementRef<HTMLCanvasElement>;
  chart: Chart | undefined;

  groupByAttributes: string[] = ['id', 'name', 'contract_person', 'phone', 'email'];
  selectedGroupBy: string = 'name';

  constructor(
    private supplierService: SupplierService,
    public router: Router,
    private reportState: ReportStateService
  ) {}

  ngOnInit() {
    this.vv()
    const report = this.reportState.getReport();
    if (report) {
      try {
        this.dynamicFilters = JSON.parse(report.filters);
      } catch (e) {
        this.dynamicFilters = [];
      }
      this.selectedGroupBy = report.groupBy;
      this.selectedChartType = report.chartType;
      this.showTable = false;
    }
    this.supplierService.getAllSuppliers().subscribe(data => {
      this.suppliers = data;
      this.filteredSuppliers = data;
    });
  }

  ngAfterViewInit() {
    this.updateChart();
  }

  addFilter() {
    this.dynamicFilters.push({ attribute: 'name', type: 'contains', value: '' });
    this.showTable = false;
  }

  removeFilter(index: number) {
    this.dynamicFilters.splice(index, 1);
    this.showTable = false;
  }

  getFilterTypes(attribute: string): string[] {
    const attrType = this.filterableAttributes.find(a => a.name === attribute)?.type;
    if (attrType === 'string') {
      return ['contains', 'equals', 'starts with', 'ends with'];
    } else if (attrType === 'number') {
      return ['equals', 'greater than', 'less than', 'between'];
    }
    return [];
  }

  getInputType(attribute: string): string {
    const attrType = this.filterableAttributes.find(a => a.name === attribute)?.type;
    return attrType === 'number' ? 'number' : 'text';
  }

  applyDynamicFilters() {
    this.filteredSuppliers = this.suppliers.filter(sup => {
      return this.dynamicFilters.every(filter => {
        const value = (sup as any)[filter.attribute];
        if (filter.type === 'contains') {
          return value && value.toLowerCase().includes(filter.value.toLowerCase());
        }
        if (filter.type === 'equals') {
          return value == filter.value;
        }
        if (filter.type === 'starts with') {
          return value && value.toLowerCase().startsWith(filter.value.toLowerCase());
        }
        if (filter.type === 'ends with') {
          return value && value.toLowerCase().endsWith(filter.value.toLowerCase());
        }
        if (filter.type === 'greater than') {
          return value > filter.value;
        }
        if (filter.type === 'less than') {
          return value < filter.value;
        }
        if (filter.type === 'between') {
          return value >= filter.value && value <= filter.value2;
        }
        return true;
      });
    });
    this.showTable = true;
    this.updateChart();
  }

  exportToCSV() {
    const items = this.filteredSuppliers;
    if (!items.length) return;

    const header = Object.keys(items[0]);
    const replacer = (key: string, value: any) => value === null ? '' : value;

    const csv = [
      header.join(','),
      ...items.map(row => header.map(fieldName =>
        JSON.stringify((row as any)[fieldName], replacer)).join(','))
    ].join('\r\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'suppliers.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }

  updateChart() {
    if (!this.supplierChartRef) return;

    const groupCounts: { [key: string]: number } = {};
    this.filteredSuppliers.forEach(sup => {
      const key = (sup as any)[this.selectedGroupBy];
      groupCounts[key] = (groupCounts[key] || 0) + 1;
    });

    const labels = Object.keys(groupCounts);
    const data = Object.values(groupCounts);

    if (this.chart) {
      this.chart.destroy();
    }

    this.chart = new Chart(this.supplierChartRef.nativeElement, {
      type: this.selectedChartType as any,
      data: {
        labels: labels,
        datasets: [{
          label: `Suppliers by ${this.selectedGroupBy.charAt(0).toUpperCase() + this.selectedGroupBy.slice(1)}`,
          data: data,
          backgroundColor: [
            'rgba(54, 162, 235, 0.5)',
            'rgba(255, 99, 132, 0.5)',
            'rgba(255, 206, 86, 0.5)',
            'rgba(75, 192, 192, 0.5)'
          ],
          borderColor: [
            'rgba(54, 162, 235, 1)',
            'rgba(255, 99, 132, 1)',
            'rgba(255, 206, 86, 1)',
            'rgba(75, 192, 192, 1)'
          ],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: true }
        }
      }
    });
  }

  onChartTypeChange() {
    this.updateChart();
  }

  onGroupByChange() {
    this.updateChart();
  }


saveReport() {
  if (!this.reportName.trim()) {
    alert('Please enter a report name.');
    return;
  }
  const report = {
    name: this.reportName,
    entityType: 'supplier',
    filters: JSON.stringify(this.dynamicFilters),
    groupBy: this.selectedGroupBy,
    chartType: this.selectedChartType,
    createdAt: new Date()
  };
  this.reportState.saveReport(report).subscribe(() => {
    alert('Report saved!');
    this.reportName = '';
    this.isSavingReport = false;
  });
}

showSaveReportInput() {
  this.isSavingReport = true;
}

  goToReportsList() {
    this.router.navigate(['/dashboard/employee/reports-list']);
  }
  // ...existing code...
deleteSupplier(id: number) {
  if (confirm('Are you sure you want to delete this supplier?')) {
    this.supplierService.deleteSupplier(id).subscribe({
      next: () => {
        this.filteredSuppliers = this.filteredSuppliers.filter(sup => sup.id !== id);
        this.suppliers = this.suppliers.filter(sup => sup.id !== id);
        alert('Supplier deleted successfully!');
      },
      error: () => {
        alert('Failed to delete supplier.');
      }
    });
  }
}
// ...existing code...

d=false
u=false
q=false
vv(){
  if (StorageService.getUSerProfile() == "finance"||StorageService.getUSerProfile() == "Operations Manager"||StorageService.getUSerProfile() == "clerk"){
this.q=true
this.d=true
this.u=true
  }
}
}
