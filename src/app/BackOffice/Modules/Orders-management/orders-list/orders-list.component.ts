import { Component, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { OrderService, OrderSupplier } from '../services/order.service';
import Chart from 'chart.js/auto';
import { Report } from '../../employee_management/models/reports.model';
import { Router } from '@angular/router';
import { ReportStateService } from '../../employee_management/services/report-state.service';
import { ExchangeService } from '../services/exchange.service';
import { StorageService } from 'src/app/auth-services/storage-service/storage.service';

interface DynamicFilter {
  attribute: string;
  type: string;
  value: any;
  value2?: any;
}

@Component({
  selector: 'app-orders-list',
  templateUrl: './orders-list.component.html',
  styleUrls: ['./orders-list.component.css']
})
export class OrdersListComponent implements OnInit, AfterViewInit {
  orders: OrderSupplier[] = [];
  filteredOrders: OrderSupplier[] = [];
  dynamicFilters: DynamicFilter[] = [];
  showTable = false;
    exchangeRates: any = {};
  selectedCurrency: string = 'TND';

  filterableAttributes = [
    { name: 'id', label: 'ID', type: 'number' },
    { name: 'supplier', label: 'Supplier', type: 'string' },
    { name: 'material', label: 'Material', type: 'string' },
    { name: 'order_date', label: 'Order Date', type: 'string' },
    { name: 'quantity_ordered', label: 'Quantity Ordered', type: 'number' },
    { name: 'status', label: 'Status', type: 'string' },
    { name: 'total_cost', label: 'Total Cost', type: 'number' }
  ];

  chartTypes: string[] = ['bar', 'pie', 'line'];
  selectedChartType: string = 'bar';
  @ViewChild('orderChart') orderChartRef!: ElementRef<HTMLCanvasElement>;
  chart: Chart | undefined;

  groupByAttributes: string[] = ['id', 'supplier', 'material', 'order_date', 'status'];
  selectedGroupBy: string = 'status';

  constructor(
    private orderService: OrderService,
    public router: Router,
    private reportState: ReportStateService,
    private exchangeRateService: ExchangeService
  ) {}

  ngOnInit() {
    this.vv()
        this.getExchangeRates();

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
    this.orderService.getAllOrders().subscribe(data => {
      this.orders = data;
      this.filteredOrders = data;
    });
  }

 getExchangeRates() {
    this.exchangeRateService.getExchangeRates().subscribe(response => {
      this.exchangeRates = response.conversion_rates;
    });
  }


    convertCurrency(montant: number): number {
    if (this.selectedCurrency === 'TND') {
      return montant;
    }
    return montant * this.exchangeRates[this.selectedCurrency];
  }









  ngAfterViewInit() {
    this.updateChart();
  }

  addFilter() {
    this.dynamicFilters.push({ attribute: 'status', type: 'contains', value: '' });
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
    this.filteredOrders = this.orders.filter(order => {
      return this.dynamicFilters.every(filter => {
        let value = (order as any)[filter.attribute];
        if (filter.attribute === 'supplier') {
          value = value?.name || value || '';
        }
        if (filter.attribute === 'material') {
          value = value?.name || value || '';
        }
        if (filter.type === 'contains') {
          return value && value.toString().toLowerCase().includes(filter.value.toString().toLowerCase());
        }
        if (filter.type === 'equals') {
          return value == filter.value;
        }
        if (filter.type === 'starts with') {
          return value && value.toString().toLowerCase().startsWith(filter.value.toString().toLowerCase());
        }
        if (filter.type === 'ends with') {
          return value && value.toString().toLowerCase().endsWith(filter.value.toString().toLowerCase());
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
    const items = this.filteredOrders;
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
    a.download = 'orders.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }

  updateChart() {
    if (!this.orderChartRef) return;

    const groupCounts: { [key: string]: number } = {};
    this.filteredOrders.forEach(order => {
      let key = (order as any)[this.selectedGroupBy];
      if (this.selectedGroupBy === 'supplier') {
        key = key?.name || key || '';
      }
      if (this.selectedGroupBy === 'material') {
        key = key?.name || key || '';
      }
      groupCounts[key] = (groupCounts[key] || 0) + 1;
    });

    const labels = Object.keys(groupCounts);
    const data = Object.values(groupCounts);

    if (this.chart) {
      this.chart.destroy();
    }

    this.chart = new Chart(this.orderChartRef.nativeElement, {
      type: this.selectedChartType as any,
      data: {
        labels: labels,
        datasets: [{
          label: `Orders by ${this.selectedGroupBy.charAt(0).toUpperCase() + this.selectedGroupBy.slice(1)}`,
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
    const name = prompt('Enter a name for the report:');
    if (!name) return;
    const report = {
      name,
      entityType: 'orderSupplier',
      filters: JSON.stringify(this.dynamicFilters),
      groupBy: this.selectedGroupBy,
      chartType: this.selectedChartType,
      createdAt: new Date()
    };
    this.reportState.saveReport(report).subscribe(() => {
      alert('Report saved!');
    });
  }

  goToReportsList() {
    this.router.navigate(['/dashboard/employee/reports-list']);
  }
  deleteOrder(id: number) {
  if (confirm('Are you sure you want to delete this order?')) {
    this.orderService.deleteOrder(id).subscribe({
      next: () => {
        this.filteredOrders = this.filteredOrders.filter(order => order.id !== id);
        this.orders = this.orders.filter(order => order.id !== id);
        alert('Order deleted successfully!');
      },
      error: () => {
        alert('Failed to delete order.');
      }
    });
  }
}
q=false
u=false
d=false
vv(){
  if (StorageService.getUSerProfile() == "Operations Manager" || StorageService.getUSerProfile() == "clerk") {
    this.q=true
    this.u=true
    this.d=true
  }
}
}
