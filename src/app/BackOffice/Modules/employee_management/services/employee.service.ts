import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Employee {
  id: number;
  name: string;
  department: string;
  role: string;
}



@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private apiUrl = 'http://localhost:8091/api/getAllEm'; // Adjust to your real endpoint

  constructor(private http: HttpClient) {}

  getAllEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.apiUrl);
  }

  addEmployee(employee: Employee): Observable<Employee> {
  return this.http.post<Employee>('http://localhost:8091/api/AddEmp', employee);
}


updateEmployee(employee: Employee): Observable<Employee> {
  return this.http.put<Employee>(`http://localhost:8091/api/UpdateEmp/${employee.id}`, employee);
}

deleteEmployee(id: number): Observable<void> {
  return this.http.delete<void>(`http://localhost:8091/api/DeleteEmp/${id}`);
}
}
