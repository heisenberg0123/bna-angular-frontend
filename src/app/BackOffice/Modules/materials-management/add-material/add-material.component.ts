import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MaterialService, Material } from '../services/material.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-material',
  templateUrl: './add-material.component.html',
  styleUrls: ['./add-material.component.css']
})
export class AddMaterialComponent {
  addMaterialForm: FormGroup;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private materialService: MaterialService,
    private router: Router
  ) {
    this.addMaterialForm = this.fb.group({
      name: ['', Validators.required],
      quantity: [0, [Validators.required, Validators.min(1)]],
      type: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.addMaterialForm.invalid) return;
    this.isSubmitting = true;
    const material: Material = this.addMaterialForm.value;
    this.materialService.addMaterial(material).subscribe({
      next: () => {
        alert('Material added successfully!');
        this.router.navigate(['/dashboard/material/material-list']);
      },
      error: () => {
        alert('Failed to add material.');
        this.isSubmitting = false;
      }
    });
  }
}
