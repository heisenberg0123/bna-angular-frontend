import { Component, OnInit, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { TransactionService, Transaction } from '../services/transaction.service';
import Chart from 'chart.js/auto';
import { Report } from '../../employee_management/models/reports.model';
import { Router } from '@angular/router';
import { ReportStateService } from '../../employee_management/services/report-state.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { StorageService } from 'src/app/auth-services/storage-service/storage.service';

interface DynamicFilter {
  attribute: string;
  type: string;
  value: any;
  value2?: any;
}

@Component({
  selector: 'app-transaction-list',
  templateUrl: './transaction-list.component.html',
  styleUrls: ['./transaction-list.component.css']
})
export class TransactionListComponent implements OnInit, AfterViewInit {
  transactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];
  dynamicFilters: DynamicFilter[] = [];
  showTable = false;
  reportName: string = '';
  isSavingReport: boolean = false;

  filterableAttributes = [
    { name: 'id', label: 'ID', type: 'number' },
    { name: 'date', label: 'Date', type: 'string' },
    { name: 'quantity', label: 'Quantity', type: 'number' },
    { name: 'material', label: 'Material', type: 'string' },
    { name: 'employee', label: 'Employee', type: 'string' }
  ];

  chartTypes: string[] = ['bar', 'pie', 'line'];
  selectedChartType: string = 'bar';
  @ViewChild('transactionChart') transactionChartRef!: ElementRef<HTMLCanvasElement>;
  chart: Chart | undefined;

  groupByAttributes: string[] = ['id', 'date', 'quantity', 'material', 'employee'];
  selectedGroupBy: string = 'type';

  constructor(
    private transactionService: TransactionService,
    private http: HttpClient,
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
    this.transactionService.getAllTransactions().subscribe(data => {
      console.log('Received transactions:', data);
      this.transactions = data;
      this.filteredTransactions = data;
      this.filteredTransactions.forEach(transaction => {
        this.predictTransactionType(transaction);
      });
    }, error => {
      console.error('Failed to load transactions:', error);
    });
  }

  ngAfterViewInit() {
    this.updateChart();
  }

  addFilter() {
    this.dynamicFilters.push({ attribute: 'type', type: 'contains', value: '' });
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
    this.filteredTransactions = this.transactions.filter(tran => {
      return this.dynamicFilters.every(filter => {
        let value = (tran as any)[filter.attribute];
        if (filter.attribute === 'material') {
          value = value?.name || value || '';
        }
        if (filter.attribute === 'employee') {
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
    this.filteredTransactions.forEach(transaction => {
      this.predictTransactionType(transaction);
    });
    this.updateChart();
  }

  exportToCSV() {
    const items = this.filteredTransactions;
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
    a.download = 'transactions.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  }

  updateChart() {
    if (!this.transactionChartRef) return;

    const groupCounts: { [key: string]: number } = {};
    this.filteredTransactions.forEach(tran => {
      let key = (tran as any)[this.selectedGroupBy];
      if (this.selectedGroupBy === 'material') {
        key = key?.name || key || '';
      }
      if (this.selectedGroupBy === 'employee') {
        key = key?.name || key || '';
      }
      groupCounts[key] = (groupCounts[key] || 0) + 1;
    });

    const labels = Object.keys(groupCounts);
    const data = Object.values(groupCounts);

    if (this.chart) {
      this.chart.destroy();
    }

    this.chart = new Chart(this.transactionChartRef.nativeElement, {
      type: this.selectedChartType as any,
      data: {
        labels: labels,
        datasets: [{
          label: `Transactions by ${this.selectedGroupBy.charAt(0).toUpperCase() + this.selectedGroupBy.slice(1)}`,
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
      entityType: 'transaction',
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

private predictTransactionType(transaction: Transaction) {
  const transactionDate = new Date(transaction.date);
  const daysSinceDate = Math.floor((transactionDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
 const payload = {
  transactionId: transaction.id,
  quantity: transaction.quantity,  // Changed from transaction_quantity
  transaction_month: transactionDate.getMonth() + 1,
  days_since_date: daysSinceDate,
  employee_id: transaction.employee?.id || 1,
  material_quantity: transaction.material?.quantity || 10
};
  console.log('Predicting for transaction', transaction.id, 'with payload:', payload);
  this.http.post<any>('http://localhost:8091/api/predict', payload).subscribe(
    pred => {
      console.log('Prediction success for transaction', transaction.id, 'result:', pred);
      transaction.predictedType = pred.type;  // Should now be "urgent"
    },
    error => {
      console.error('Prediction failed for transaction', transaction.id, error);
      transaction.predictedType = 'Unknown';
    }
  );
}

  getTypeColor(type: string | undefined): string {
    switch (type?.toLowerCase()) {
      case 'high_value':
        return '#ff6384';
      case 'urgent':
        return '#ffcd56';
      case 'standard':
        return '#36a2eb';
      default:
        return '#d3d3d3';
    }
  }

  getTextColor(type: string | undefined): string {
    switch (type?.toLowerCase()) {
      case 'high_value':
      case 'urgent':
      case 'standard':
        return '#ffffff';
      default:
        return '#000000';
    }
  }
  deleteTransaction(id: number) {
  if (confirm('Are you sure you want to delete this transaction?')) {
    this.transactionService.deleteTransaction(id).subscribe({
      next: () => {
        this.filteredTransactions = this.filteredTransactions.filter(tran => tran.id !== id);
        this.transactions = this.transactions.filter(tran => tran.id !== id);
        alert('Transaction deleted successfully!');
      },
      error: () => {
        alert('Failed to delete transaction.');
      }
    });
  }
}
q=false
u=false
d=false
vv(){
  if (StorageService.getUSerProfile() == "Operations Manager"|| StorageService.getUSerProfile() == "clerk") {
    this.q=true
    this.u=true
    this.d=true
  }
}
}
