import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { OrderService, OrderSupplier } from '../services/order.service';
import { MaterialService, Material } from '../../materials-management/services/material.service';
import { SupplierService, Supplier } from '../../Suppliers-management/services/supplier.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-update-order',
  templateUrl: './update-order.component.html',
  styleUrls: ['./update-order.component.css']
})
export class UpdateOrderComponent implements OnInit {
  updateOrderForm: FormGroup;
  isSubmitting = false;
  orderId: number | null = null;
  materials: Material[] = [];
  suppliers: Supplier[] = [];

  constructor(
    private fb: FormBuilder,
    private orderService: OrderService,
    private materialService: MaterialService,
    private supplierService: SupplierService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.updateOrderForm = this.fb.group({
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

    this.orderId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.orderId) {
      this.orderService.getAllOrders().subscribe(orders => {
        const order = orders.find(o => o.id === this.orderId);
        if (order) {
          this.updateOrderForm.patchValue({
            ...order,
            supplier: order.supplier.id,
            material: order.material.id
          });
        }
      });
    }
  }

  onSubmit() {
    if (this.updateOrderForm.invalid || !this.orderId) return;
    this.isSubmitting = true;
    const updatedOrder: OrderSupplier = {
      id: this.orderId,
      ...this.updateOrderForm.value,
      supplier: this.suppliers.find(s => s.id == this.updateOrderForm.value.supplier),
      material: this.materials.find(m => m.id == this.updateOrderForm.value.material)
    };
    this.orderService.updateOrder(updatedOrder).subscribe({
      next: () => {
        alert('Order updated successfully!');
        this.router.navigate(['/dashboard/order/orders-list']);
      },
      error: () => {
        alert('Failed to update order.');
        this.isSubmitting = false;
      }
    });
  }
}