import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Supplier {
  id: number;
  name: string;
  contract_person: string;
  phone: string;
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class SupplierService {
  private apiUrl = 'http://localhost:8091/api/supplier'; // Adjust endpoint as needed

  constructor(private http: HttpClient) {}

  getAllSuppliers(): Observable<Supplier[]> {
    return this.http.get<Supplier[]>(this.apiUrl + 'getSuppliers');
  }


// ...existing code...
addSupplier(supplier: Supplier): Observable<Supplier> {
  return this.http.post<Supplier>(this.apiUrl + '/addSupplier', supplier);
}

updateSupplier(supplier: Supplier): Observable<Supplier> {
  return this.http.put<Supplier>(`${this.apiUrl}/updateSupplier/${supplier.id}`, supplier);
}

deleteSupplier(id: number): Observable<void> {
  return this.http.delete<void>(`${this.apiUrl}/Delete/${id}`);
}
// ...existing code...

}
