import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Transaction {
  id: number;
  quantity: number;
  date: string; // or Date, depending on your backend
  material: { id: number; quantity: number; name?: string }; // Ensure quantity is present
  employee: { id: number; name?: string; role?: string }; // Add role if Spring returns it
  predictedType?: string;
}
export interface Material {
  id: number;
  name: string;
  quantity: number;
  type: string;
}

export interface Employee {
  id: number;
  name: string;
  description: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class TransactionService {
  private apiUrl = 'http://localhost:8091/api/getAllT'; // Adjust to your backend endpoint

  constructor(private http: HttpClient) {}

  getAllTransactions(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(this.apiUrl);
  }
// ...existing code...
addTransaction(transaction: Transaction): Observable<Transaction> {
  return this.http.post<Transaction>('http://localhost:8091/api/AddTrans', transaction);
}
// ...existing code...
  updateTransaction(transaction: Transaction): Observable<Transaction> {
  return this.http.put<Transaction>(`http://localhost:8091/api/UpdateTrans/${transaction.id}`, transaction);
}

deleteTransaction(id: number): Observable<void> {
  return this.http.delete<void>(`http://localhost:8091/api/DeleteTrans/${id}`);
}
}
