import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { OrderService, OrderSupplier } from '../services/order.service';
import { MaterialService, Material } from '../../materials-management/services/material.service';
import { SupplierService, Supplier } from '../../Suppliers-management/services/supplier.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-order',
  templateUrl: './add-order.component.html',
  styleUrls: ['./add-order.component.css']
})
export class AddOrderComponent implements OnInit {
  addOrderForm: FormGroup;
  isSubmitting = false;
  materials: Material[] = [];
  suppliers: Supplier[] = [];

  constructor(
    private fb: FormBuilder,
    private orderService: OrderService,
    private materialService: MaterialService,
    private supplierService: SupplierService,
    private router: Router
  ) {
    this.addOrderForm = this.fb.group({
      supplier: ['', Validators.required],
      material: ['', Validators.required],
      order_date: ['', Validators.required],
      quantity_ordered: [0, [Validators.required, Validators.min(1)]],
      status: ['', Validators.required],
      total_cost: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit() {
    this.materialService.getAllMaterials().subscribe(data => {
      this.materials = data;
    });
    this.supplierService.getAllSuppliers().subscribe(data => {
      this.suppliers = data;
    });
  }

  onSubmit() {
    if (this.addOrderForm.invalid) return;
    this.isSubmitting = true;
    const order: OrderSupplier = {
      ...this.addOrderForm.value,
      material: this.materials.find(m => m.id == this.addOrderForm.value.material),
      supplier: this.suppliers.find(s => s.id == this.addOrderForm.value.supplier)
    };
    this.orderService.addOrder(order).subscribe({
      next: () => {
        alert('Order added successfully!');
        this.router.navigate(['/dashboard/order/orders-list']);
      },
      error: () => {
        alert('Failed to add order.');
        this.isSubmitting = false;
      }
    });
  }
}