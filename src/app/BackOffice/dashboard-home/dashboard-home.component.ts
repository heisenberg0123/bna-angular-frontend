import { AfterViewInit, Component } from '@angular/core';
import * as ApexCharts from 'apexcharts';
import * as echarts from 'echarts';
import { EmployeeService } from '../Modules/employee_management/services/employee.service';
import { MaterialService } from '../Modules/materials-management/services/material.service';
import { TransactionService } from '../Modules/transaction-management/services/transaction.service';

@Component({
  selector: 'app-dashboard-home',
  templateUrl: './dashboard-home.component.html',
  styleUrls: ['./dashboard-home.component.css']
})
export class DashboardHomeComponent implements AfterViewInit {
  isChatOpen: boolean = false; // Controls chat visibility
 employeeCount = 0;
  materialCount = 0;
  transactionCount = 0;

  
  // For chart data
  typeCounts = {
    transactions: 0,
    materials: 0,
    employees: 0,
    suppliers: 0
  };

  
 constructor(
    private employeeService: EmployeeService,
    private materialService: MaterialService,
    private transactionService: TransactionService
  ) {}

  ngOnInit() {
    this.employeeService.getAllEmployees().subscribe(data => {
      this.employeeCount = data.length;
    });
    this.materialService.getAllMaterials().subscribe(data => {
      this.materialCount = data.length;
    });
    this.transactionService.getAllTransactions().subscribe(data => {
      this.transactionCount = data.length;
    });
  }






  ngAfterViewInit(): void {
    this.initApexChart();
    this.initECharts();
    this.initBudgetChart();
    this.initTrafficChart();
  }

  toggleChat(): void {
    this.isChatOpen = !this.isChatOpen;
  }
  private initApexChart(): void {
    const chart = new ApexCharts(document.querySelector("#reportsChart") as HTMLElement, {
      series: [{
        name: 'Count',
        data: [
          this.typeCounts.transactions,
          this.typeCounts.materials,
          this.typeCounts.employees,
          this.typeCounts.suppliers
        ]
      }],
      chart: {
        height: 350,
        type: 'bar',
        toolbar: { show: false }
      },
      xaxis: {
        categories: ['Transactions', 'Materials', 'Employees', 'Suppliers']
      },
      colors: ['#3b82f6', '#f59e42', '#059669', '#6366f1'],
      title: { text: 'Entities Count by Type', align: 'left' }
    });
    chart.render();
  }

  private initECharts(): void {
    const budgetChart = echarts.init(document.querySelector("#budgetChart") as HTMLElement);
    budgetChart.setOption({
      legend: { data: ['Allocated Budget', 'Actual Spending'] },
      radar: {
        indicator: [
          { name: 'Sales', max: 6500 },
          { name: 'Administration', max: 16000 },
          { name: 'Information Technology', max: 30000 },
          { name: 'Customer Support', max: 38000 },
          { name: 'Development', max: 52000 },
          { name: 'Marketing', max: 25000 }
        ]
      },
      series: [{
        name: 'Budget vs spending',
        type: 'radar',
        data: [{
          value: [4200, 3000, 20000, 35000, 50000, 18000],
          name: 'Allocated Budget'
        }, {
          value: [5000, 14000, 28000, 26000, 42000, 21000],
          name: 'Actual Spending'
        }]
      }]
    });
  }

  private initBudgetChart(): void {
    const trafficChart = echarts.init(document.querySelector("#trafficChart") as HTMLElement);
    trafficChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { top: '5%', left: 'center' },
      series: [{
        name: 'Access From',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        label: { show: false, position: 'center' },
        emphasis: {
          label: { show: true, fontSize: '18', fontWeight: 'bold' }
        },
        labelLine: { show: false },
        data: [
          { value: 1048, name: 'Search Engine' },
          { value: 735, name: 'Direct' },
          { value: 580, name: 'Email' },
          { value: 484, name: 'Union Ads' },
          { value: 300, name: 'Video Ads' }
        ]
      }]
    });
  }

  private initTrafficChart(): void {
    // Add additional chart initializations here if needed
  }
}
