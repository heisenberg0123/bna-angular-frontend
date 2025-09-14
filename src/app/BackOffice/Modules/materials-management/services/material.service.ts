import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Material {
  id: number;
  name: string;
  quantity: number;
  type: string;
}

@Injectable({
  providedIn: 'root'
})
export class MaterialService {
  private apiUrl = 'http://localhost:8091/api/getAll'; // Adjust to your backend endpoint

  constructor(private http: HttpClient) {}

  getAllMaterials(): Observable<Material[]> {
    return this.http.get<Material[]>(this.apiUrl);
  }
// ...existing code...
addMaterial(material: Material): Observable<Material> {
  return this.http.post<Material>('http://localhost:8091/api/AddMat', material);
}
// ...existing code...

updateMaterial(material: Material): Observable<Material> {
  return this.http.put<Material>(`http://localhost:8091/api/UpdateMat/${material.id}`, material);
}

deleteMaterial(id: number): Observable<void> {
  return this.http.delete<void>(`http://localhost:8091/api/DeleteMat/${id}`);
}

}
