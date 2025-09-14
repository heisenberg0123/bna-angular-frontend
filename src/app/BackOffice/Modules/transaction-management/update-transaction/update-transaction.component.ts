import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TransactionService, Transaction } from '../services/transaction.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-update-transaction',
  templateUrl: './update-transaction.component.html',
  styleUrls: ['./update-transaction.component.css']
})
export class UpdateTransactionComponent implements OnInit {
  updateTransactionForm: FormGroup;
  isSubmitting = false;
  transactionId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private transactionService: TransactionService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.updateTransactionForm = this.fb.group({
      quantity: [0, [Validators.required, Validators.min(1)]],
      date: ['', Validators.required],
      material: ['', Validators.required],
      employee: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.transactionId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.transactionId) {
      this.transactionService.getAllTransactions().subscribe(transactions => {
        const tran = transactions.find(t => t.id === this.transactionId);
        if (tran) {
          this.updateTransactionForm.patchValue({
            quantity: tran.quantity,
            date: tran.date,
            material: tran.material.name || tran.material,
            employee: tran.employee.name || tran.employee
          });
        }
      });
    }
  }

  onSubmit() {
    if (this.updateTransactionForm.invalid || !this.transactionId) return;
    this.isSubmitting = true;
    const updatedTransaction: Transaction = { id: this.transactionId, ...this.updateTransactionForm.value };
    this.transactionService.updateTransaction(updatedTransaction).subscribe({
      next: () => {
        alert('Transaction updated successfully!');
        this.router.navigate(['/dashboard/transaction/transaction-list']);
      },
      error: () => {
        alert('Failed to update transaction.');
        this.isSubmitting = false;
      }
    });
  }
}