import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SupplierService, Supplier } from '../services/supplier.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-supplier',
  templateUrl: './add-supplier.component.html',
  styleUrls: ['./add-supplier.component.css']
})
export class AddSupplierComponent {
  addSupplierForm: FormGroup;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private supplierService: SupplierService,
    private router: Router
  ) {
    this.addSupplierForm = this.fb.group({
      name: ['', Validators.required],
      contract_person: ['', Validators.required],
      phone: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit() {
    if (this.addSupplierForm.invalid) return;
    this.isSubmitting = true;
    const supplier: Supplier = this.addSupplierForm.value;
    this.supplierService.addSupplier(supplier).subscribe({
      next: () => {
        alert('Supplier added successfully!');
        this.router.navigate(['/dashboard/supplier/suppliers-list']);
      },
      error: () => {
        alert('Failed to add supplier.');
        this.isSubmitting = false;
      }
    });
  }
}
