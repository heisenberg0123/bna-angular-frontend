import { Component, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { MaterialService, Material } from '../services/material.service';
import Chart from 'chart.js/auto';
import { Report } from '../../employee_management/models/reports.model';
import { Router } from '@angular/router';
import { ReportStateService } from '../../employee_management/services/report-state.service';
import { MaterialPriceService } from '../services/material-price.service';
import { StorageService } from 'src/app/auth-services/storage-service/storage.service';
interface DynamicFilter {
  attribute: string;
  type: string;
  value: any;         // for single-value filters
  value2?: any;       // for 'between' filters
}
@Component({
  selector: 'app-materials-list',
  templateUrl: './materials-list.component.html',
  styleUrls: ['./materials-list.component.css']
})
export class MaterialListComponent implements OnInit, AfterViewInit {
  materials: Material[] = [];
  filteredMaterials: Material[] = [];
  dynamicFilters: DynamicFilter[] = [];
  prices: { [key: string]: number } = {}; // Not used yet, kept for future price integration
  generalPrices: { name: string; price: number }[] = [];
  showTable = false;
    filteredSuppliers: any[] = [];
  supplierNews: { title: string; description: string; url: string }[] = [];
  manualRates: { [key: string]: number } = {};
    manualQualityFactors: { [key: string]: number } = {};
reportName: string = '';
isSavingReport: boolean = false;


  filterableAttributes = [
    { name: 'id', label: 'ID', type: 'number' },
    { name: 'name', label: 'Name', type: 'string' },
    { name: 'quantity', label: 'Quantity', type: 'number' },
    { name: 'type', label: 'Type', type: 'string' }
    // Add more as needed
  ];

  // Chart
  chartTypes: string[] = ['bar', 'pie', 'line'];
  selectedChartType: string = 'bar';
  groupByAttributes: string[] = ['id', 'name', 'quantity', 'type'];
  selectedGroupBy: string = 'type';
  @ViewChild('materialChart') materialChartRef!: ElementRef<HTMLCanvasElement>;
  chart: Chart | undefined;
  reportService: any;


  constructor(private materialService: MaterialService,    public router: Router,private reportState: ReportStateService,
    private materialPriceService: MaterialPriceService
  ) {}
  ngOnInit() {
    this.vv()
  this.materialPriceService.supplierNews$.subscribe(news => {
      this.supplierNews = news;
      console.log('Component received supplier news:', this.supplierNews);
    });






    this.materialPriceService.generalPrices$.subscribe(prices => {
      this.generalPrices = prices;
      console.log('Component received general prices:', this.generalPrices); // Debug
    });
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
    this.materialService.getAllMaterials().subscribe(data => {
      this.materials = data;
      this.filteredMaterials = data;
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
    this.filteredMaterials = this.materials.filter(mat => {
      return this.dynamicFilters.every(filter => {
        const value = (mat as any)[filter.attribute];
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
    this.showTable = true;
    // updateChart() if you have charts
  }

  exportToCSV() {
    const items = this.filteredMaterials;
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
    a.download = 'materials.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }

  updateChart() {
    if (!this.materialChartRef) return;

    // Group by the selected attribute
    const groupCounts: { [key: string]: number } = {};
    this.filteredMaterials.forEach(mat => {
      const key = (mat as any)[this.selectedGroupBy];
      groupCounts[key] = (groupCounts[key] || 0) + 1;
    });

    const labels = Object.keys(groupCounts);
    const data = Object.values(groupCounts);

    if (this.chart) {
      this.chart.destroy();
    }

    this.chart = new Chart(this.materialChartRef.nativeElement, {
      type: this.selectedChartType as any,
      data: {
        labels: labels,
        datasets: [{
          label: `Materials by ${this.selectedGroupBy.charAt(0).toUpperCase() + this.selectedGroupBy.slice(1)}`,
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
    entityType: 'material',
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

  deleteMaterial(id: number) {
  if (confirm('Are you sure you want to delete this material?')) {
    this.materialService.deleteMaterial(id).subscribe({
      next: () => {
        this.filteredMaterials = this.filteredMaterials.filter(mat => mat.id !== id);
        this.materials = this.materials.filter(mat => mat.id !== id);
        alert('Material deleted successfully!');
      },
      error: () => {
        alert('Failed to delete material.');
      }
    });
  }
}
d=false
u=false
q=false
vv(){
  if (StorageService.getUSerProfile() == "finance" || StorageService.getUSerProfile() == "clerk"){
this.q=true
this.d=true
this.u=true
  }
}
}
