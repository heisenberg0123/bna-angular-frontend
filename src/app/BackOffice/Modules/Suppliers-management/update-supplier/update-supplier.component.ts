import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SupplierService, Supplier } from '../services/supplier.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-update-supplier',
  templateUrl: './update-supplier.component.html',
  styleUrls: ['./update-supplier.component.css']
})
export class UpdateSupplierComponent implements OnInit {
  updateSupplierForm: FormGroup;
  isSubmitting = false;
  supplierId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private supplierService: SupplierService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.updateSupplierForm = this.fb.group({
      name: ['', Validators.required],
      contract_person: ['', Validators.required],
      phone: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit() {
    this.supplierId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.supplierId) {
      this.supplierService.getAllSuppliers().subscribe(suppliers => {
        const sup = suppliers.find(s => s.id === this.supplierId);
        if (sup) {
          this.updateSupplierForm.patchValue(sup);
        }
      });
    }
  }

  onSubmit() {
    if (this.updateSupplierForm.invalid || !this.supplierId) return;
    this.isSubmitting = true;
    const updatedSupplier: Supplier = { id: this.supplierId, ...this.updateSupplierForm.value };
    this.supplierService.updateSupplier(updatedSupplier).subscribe({
      next: () => {
        alert('Supplier updated successfully!');
        this.router.navigate(['/dashboard/supplier/suppliers-list']);
      },
      error: () => {
        alert('Failed to update supplier.');
        this.isSubmitting = false;
      }
    });
  }
}