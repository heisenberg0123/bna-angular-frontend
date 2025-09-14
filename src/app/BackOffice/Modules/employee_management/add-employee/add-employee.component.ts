import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EmployeeService, Employee } from '../services/employee.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-employee',
  templateUrl: './add-employee.component.html',
  styleUrls: ['./add-employee.component.css']
})
export class AddEmployeeComponent {
  addEmployeeForm: FormGroup;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private router: Router
  ) {
    this.addEmployeeForm = this.fb.group({
      name: ['', Validators.required],
      department: ['', Validators.required],
      role: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.addEmployeeForm.invalid) return;
    this.isSubmitting = true;
    const employee: Employee = this.addEmployeeForm.value;
    this.employeeService.addEmployee(employee).subscribe({
      next: () => {
        alert('Employee added successfully!');
        this.router.navigate(['/dashboard/employee/employee-list']);
      },
      error: () => {
        alert('Failed to add employee.');
        this.isSubmitting = false;
      }
    });
  }
}
