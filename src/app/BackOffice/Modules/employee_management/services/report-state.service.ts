import { Injectable } from '@angular/core';
import { Report } from '../models/reports.model';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReportStateService {
  private apiUrl = 'http://localhost:8091/api/reports';
  constructor(private http:HttpClient){}
  private reportToRestore: Report | null = null;

  setReport(report: Report) {
    this.reportToRestore = report;
  }

  getReport(): Report | null {
    const report = this.reportToRestore;
    this.reportToRestore = null; // Clear after getting
    return report;
  }

  saveReport(report: Report): Observable<Report> {
    return this.http.post<Report>(this.apiUrl + '/post', report);
  }

  getReports(): Observable<Report[]> {
    return this.http.get<Report[]>(this.apiUrl+'/get');
  }
  deleteReport(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl+'/delete'}/${id}`);
  }
}
