import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MaterialService, Material } from '../services/material.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-update-material',
  templateUrl: './update-material.component.html',
  styleUrls: ['./update-material.component.css']
})
export class UpdateMaterialComponent implements OnInit {
  updateMaterialForm: FormGroup;
  isSubmitting = false;
  materialId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private materialService: MaterialService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.updateMaterialForm = this.fb.group({
      name: ['', Validators.required],
      quantity: [0, [Validators.required, Validators.min(1)]],
      type: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.materialId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.materialId) {
      this.materialService.getAllMaterials().subscribe(materials => {
        const mat = materials.find(m => m.id === this.materialId);
        if (mat) {
          this.updateMaterialForm.patchValue(mat);
        }
      });
    }
  }

  onSubmit() {
    if (this.updateMaterialForm.invalid || !this.materialId) return;
    this.isSubmitting = true;
    const updatedMaterial: Material = { id: this.materialId, ...this.updateMaterialForm.value };
    this.materialService.updateMaterial(updatedMaterial).subscribe({
      next: () => {
        alert('Material updated successfully!');
        this.router.navigate(['/dashboard/material/material-list']);
      },
      error: () => {
        alert('Failed to update material.');
        this.isSubmitting = false;
      }
    });
  }
}