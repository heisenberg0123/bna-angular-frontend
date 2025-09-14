import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TransactionService, Transaction } from '../services/transaction.service';
import { MaterialService, Material } from '../../materials-management/services/material.service';
import { EmployeeService, Employee } from '../../employee_management/services/employee.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-transaction',
  templateUrl: './add-transaction.component.html',
  styleUrls: ['./add-transaction.component.css']
})
export class AddTransactionComponent implements OnInit {
  addTransactionForm: FormGroup;
  isSubmitting = false;
  employees: Employee[] = [];
  materials: Material[] = [];

  constructor(
    private fb: FormBuilder,
    private transactionService: TransactionService,
    private materialService: MaterialService,
    private employeeService: EmployeeService,
    private router: Router
  ) {
    this.addTransactionForm = this.fb.group({
      quantity: [0, [Validators.required, Validators.min(1)]],
      date: ['', Validators.required],
      material: ['', Validators.required],
      employee: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.materialService.getAllMaterials().subscribe(data => {
      this.materials = data;
    });
    this.employeeService.getAllEmployees().subscribe(data => {
      this.employees = data;
    });
  }

  onSubmit() {
    if (this.addTransactionForm.invalid) return;
    this.isSubmitting = true;
    const transaction: Transaction = {
      ...this.addTransactionForm.value,
      material: this.materials.find(m => m.id == this.addTransactionForm.value.material),
      employee: this.employees.find(e => e.id == this.addTransactionForm.value.employee)
    };
    this.transactionService.addTransaction(transaction).subscribe({
      next: () => {
        alert('Transaction added successfully!');
        this.router.navigate(['/dashboard/transaction/transaction-list']);
      },
      error: () => {
        alert('Failed to add transaction.');
        this.isSubmitting = false;
      }
    });
  }
}
