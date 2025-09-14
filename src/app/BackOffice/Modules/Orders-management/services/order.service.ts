import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OrderSupplier {
  id: number;
  supplier: any;
  material: any;
  order_date: string;
  quantity_ordered: number;
  status: string;
  total_cost: number;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = 'http://localhost:8091/api';

  constructor(private http: HttpClient) {}

  getAllOrders(): Observable<OrderSupplier[]> {
    return this.http.get<OrderSupplier[]>(this.apiUrl + '/getOrders');
  }

  addOrder(order: OrderSupplier): Observable<OrderSupplier> {
    return this.http.post<OrderSupplier>(this.apiUrl + '/addOrders', order);
  }

  updateOrder(order: OrderSupplier): Observable<OrderSupplier> {
    return this.http.put<OrderSupplier>(`${this.apiUrl}/UpdateOrders/${order.id}`, order);
  }

  deleteOrder(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/order/${id}`);
  }
}