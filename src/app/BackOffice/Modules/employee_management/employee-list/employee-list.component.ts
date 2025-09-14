import { Component, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { EmployeeService, Employee } from '../services/employee.service';
import Chart from 'chart.js/auto';
import { Report } from '../models/reports.model';
import { Router } from '@angular/router';
import { ReportStateService } from '../services/report-state.service';
import { StorageService } from 'src/app/auth-services/storage-service/storage.service';

import {MatIconModule} from '@angular/material/icon';
import {MatDividerModule} from '@angular/material/divider';
import {MatButtonModule} from '@angular/material/button';

interface DynamicFilter {
  attribute: string;
  type: string;
  value: any;         // for single-value filters
  value2?: any;       // for 'between' filters
}

@Component({
  selector: 'app-employee-list',
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.css']
})
export class EmployeeListComponent implements OnInit, AfterViewInit {

  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  filters = { id: '', name: '', department: '', role: '' };
  reportName: string = '';
isSavingReport: boolean = false;

  // Chart
  chartTypes: string[] = ['bar', 'pie', 'line'];
  selectedChartType: string = 'bar';
  @ViewChild('employeeChart') employeeChartRef!: ElementRef<HTMLCanvasElement>;
  chart: Chart | undefined;

  // Group By
  groupByAttributes: string[] = ['role', 'name', 'description', 'id'];
  selectedGroupBy: string = 'role';

  dynamicFilters: DynamicFilter[] = [];
  showTable = false; // Controls table display

  filterableAttributes = [
    { name: 'id', label: 'ID', type: 'number' },
    { name: 'name', label: 'Name', type: 'string' },
    { name: 'department', label: 'Department', type: 'string' },
    { name: 'role', label: 'Role', type: 'string' }
  ];

  constructor(
    private employeeService: EmployeeService,
    public router: Router,
    private reportState: ReportStateService
  ) {}

  ngOnInit() {
    this.vv()
    const report = this.reportState.getReport();
    if (report) {
      try {
        this.dynamicFilters = JSON.parse(report.filters); // <-- restore dynamic filters!
      } catch (e) {
        this.dynamicFilters = [];
      }
      this.selectedGroupBy = report.groupBy;
      this.selectedChartType = report.chartType;
      this.showTable = false; // Hide table until user clicks Search (optional)
    }
    this.employeeService.getAllEmployees().subscribe(data => {
      this.employees = data;
      this.filteredEmployees = data;
      // Do not show table yet
    });
  }

  ngAfterViewInit() {
    this.updateChart();
  }

  addFilter() {
    this.dynamicFilters.push({ attribute: 'name', type: 'contains', value: '' });
    this.showTable = false; // Hide table until Search is clicked
  }

  removeFilter(index: number) {
    this.dynamicFilters.splice(index, 1);
    this.showTable = false; // Hide table until Search is clicked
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
    this.filteredEmployees = this.employees.filter(emp => {
      return this.dynamicFilters.every(filter => {
        const value = (emp as any)[filter.attribute];
        if (filter.type === 'contains') {
          return value.toLowerCase().includes(filter.value.toLowerCase());
        }
        if (filter.type === 'equals') {
          return value == filter.value;
        }
        if (filter.type === 'starts with') {
          return value.toLowerCase().startsWith(filter.value.toLowerCase());
        }
        if (filter.type === 'ends with') {
          return value.toLowerCase().endsWith(filter.value.toLowerCase());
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
    this.showTable = true; // Show the table only after search
    this.updateChart();
  }

  exportToCSV() {
    const items = this.filteredEmployees;
    if (!items.length) return;

    const header = Object.keys(items[0]);
    const replacer = (key: string, value: any) => value === null ? '' : value;

    const csv = [
      header.join(','), // header row first
      ...items.map(row => header.map(fieldName =>
        JSON.stringify((row as any)[fieldName], replacer)).join(','))
    ].join('\r\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'employees.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }

  updateChart() {
    if (!this.employeeChartRef) return;

    // Group by the selected attribute
    const groupCounts: { [key: string]: number } = {};
    this.filteredEmployees.forEach(emp => {
      const key = (emp as any)[this.selectedGroupBy];
      groupCounts[key] = (groupCounts[key] || 0) + 1;
    });

    const labels = Object.keys(groupCounts);
    const data = Object.values(groupCounts);

    if (this.chart) {
      this.chart.destroy();
    }

    this.chart = new Chart(this.employeeChartRef.nativeElement, {
      type: this.selectedChartType as any,
      data: {
        labels: labels,
        datasets: [{
          label: `Employees by ${this.selectedGroupBy.charAt(0).toUpperCase() + this.selectedGroupBy.slice(1)}`,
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
    entityType: 'employee',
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

  allFiltersValid(): boolean {
    return this.dynamicFilters.length > 0 &&
      this.dynamicFilters.every(f => f.attribute && f.type && f.value !== '');
  }


  deleteEmployee(id: number) {
  if (confirm('Are you sure you want to delete this employee?')) {
    this.employeeService.deleteEmployee(id).subscribe({
      next: () => {
        this.filteredEmployees = this.filteredEmployees.filter(emp => emp.id !== id);
        this.employees = this.employees.filter(emp => emp.id !== id);
        alert('Employee deleted successfully!');
      },
      error: () => {
        alert('Failed to delete employee.');
      }
    });
  }
}
d=false
u=false
q=false
vv(){
  if (StorageService.getUSerProfile() == "finance"|| StorageService.getUSerProfile() == "clerk"){
this.q=true
this.d=true
this.u=true
  }
}
}
