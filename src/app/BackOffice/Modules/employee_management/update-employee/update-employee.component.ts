import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EmployeeService, Employee } from '../services/employee.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-update-employee',
  templateUrl: './update-employee.component.html',
  styleUrls: ['./update-employee.component.css']
})
export class UpdateEmployeeComponent implements OnInit {
  updateEmployeeForm: FormGroup;
  isSubmitting = false;
  employeeId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.updateEmployeeForm = this.fb.group({
      name: ['', Validators.required],
      department: ['', Validators.required],
      role: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.employeeId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.employeeId) {
      this.employeeService.getAllEmployees().subscribe(employees => {
        const emp = employees.find(e => e.id === this.employeeId);
        if (emp) {
          this.updateEmployeeForm.patchValue(emp);
        }
      });
    }
  }

  onSubmit() {
    if (this.updateEmployeeForm.invalid || !this.employeeId) return;
    this.isSubmitting = true;
    const updatedEmployee: Employee = { id: this.employeeId, ...this.updateEmployeeForm.value };
    this.employeeService.updateEmployee(updatedEmployee).subscribe({
      next: () => {
        alert('Employee updated successfully!');
        this.router.navigate(['/dashboard/employee/employee-list']);
      },
      error: () => {
        alert('Failed to update employee.');
        this.isSubmitting = false;
      }
    });
  }
}
