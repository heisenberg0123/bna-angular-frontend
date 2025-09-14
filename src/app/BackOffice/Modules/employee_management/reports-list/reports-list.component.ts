import { Component, OnInit, OnDestroy } from '@angular/core';
import { Report } from '../models/reports.model';
import { Router } from '@angular/router';
import { ReportStateService } from '../services/report-state.service';
import { Job } from '../models/job';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-reports-list',
  templateUrl: './reports-list.component.html',
  styleUrls: ['./reports-list.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class ReportsListComponent implements OnInit, OnDestroy {
  filters: any = {};
  selectedGroupBy: string = '';
  selectedChartType: string = '';
  reports: Report[] = [];
  newJobDateTime: string = new Date(Date.now() + 5 * 60000).toISOString().slice(0, 16); // Default: now + 5 min
  newJobFormat: string = 'csv';
  minDateTime: string = new Date().toISOString().slice(0, 16); // Minimum date/time
  private intervalId: any;

  constructor(private router: Router, private reportState: ReportStateService, private http: HttpClient) {}

  ngOnInit() {
    this.loadReports();
    this.startJobCheck();
  }

  ngOnDestroy() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  loadReports() {
    this.reportState.getReports().subscribe((data: Report[]) => {
      this.reports = data;
    });
  }

  viewReport(report: Report) {
    this.reportState.setReport(report);
    if (report.entityType === 'employee') {
      this.router.navigate(['/dashboard/employee/employee-list']);
    } else if (report.entityType === 'material') {
      this.router.navigate(['/dashboard/material/material-list']);
    } else if (report.entityType === 'transaction') {
      this.router.navigate(['/dashboard/transaction/transaction-list']);
    } else if (report.entityType === 'supplier') {
      this.router.navigate(['/dashboard/supplier/suppliers-list']);
    }
  }

  applyFilter() {
    // Implement or delegate to your filtering logic
  }

  editReport(report: Report) {
    alert('Edit report: ' + report.id);
  }

  deleteReport(report: Report) {
    if (report.id !== undefined) {
      this.reportState.deleteReport(report.id).subscribe(() => {
        this.reportState.getReports().subscribe((data: any) => {
          this.reports = data;
        });
      });
    } else {
      // Optionally handle the error (e.g., show a message)
    }
  }


  openAddJobDialog(report: Report) {
    if (report.id === undefined) {
      alert('Report ID is undefined, cannot schedule job.');
      return;
    }
    console.log('Selected date/time:', this.newJobDateTime); // Debug log
    const dateTime = new Date(this.newJobDateTime);
    if (isNaN(dateTime.getTime())) {
      alert('Invalid date and time. Please use the picker and select a valid time.');
      return;
    }
    const now = new Date();
    if (dateTime <= now) {
      alert('Please select a future date and time.');
      return;
    }
    const formattedDateTime = dateTime.toISOString().slice(0, 16).replace('T', 'T'); // e.g., 2025-08-26T18:50
    const format = this.newJobFormat;

    this.http.post(`http://localhost:8091/api/reports/${report.id}/schedule`, null, {
      params: {
        scheduledDate: formattedDateTime,
        format: format.toLowerCase()
      }
    }).subscribe({
      next: () => {
        alert('Job scheduled for ' + formattedDateTime + ' as ' + format + '!');
        this.loadReports(); // Refresh reports after scheduling
      },
      error: () => alert('Failed to schedule job.')
    });
  }

  startJobCheck() {
    this.intervalId = setInterval(() => {
      console.log('Checking jobs...', this.reports); // Debug log
      this.loadReports(); // Force refresh of reports
      this.reports.forEach(report => {
        if (report.scheduledExport && report.id !== undefined) { // Type guard
          console.log('Raw scheduledExport for report', report.id, ':', report.scheduledExport); // Added debug
          const jobData = this.parseScheduledExport(report.scheduledExport);
          console.log('Job data for report', report.id, jobData); // Debug log
          if (jobData.done && jobData.filePath && !this.isDownloaded(report.id)) {
            console.log('Attempting download for report', report.id, 'at', jobData.filePath); // Debug download
            this.downloadReport(report.id, jobData.filePath); // Auto-download when detected
          } else if (jobData.done && this.isDownloaded(report.id)) {
            console.log('Report', report.id, 'already downloaded, skipping'); // Debug skip
          }
        }
      });
    }, 30000); // Check every 30 seconds for faster response
  }

  isDownloaded(reportId: number): boolean {
    return localStorage.getItem(`downloaded_${reportId}`) === 'true';
  }

  // Manual reset for testing
  resetDownload(reportId: number) {
    localStorage.removeItem(`downloaded_${reportId}`);
    console.log('Reset downloaded flag for report', reportId);
    this.loadReports(); // Refresh to check again
  }

  downloadReport(reportId: number, filePath: string) {
    // Convert Windows-style path to URL-friendly format
    const urlPath = filePath.replace(/\\/g, '/');
    this.http.get(`http://localhost:8091/api/reports/${reportId}/download`, {
      responseType: 'blob'
    }).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = urlPath.split('/').pop() || `report_${reportId}.csv`; // Use filename from path
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        localStorage.setItem(`downloaded_${reportId}`, 'true'); // Mark as downloaded
        alert('Report downloaded automatically!'); // Notify user
      },
      error: (err) => {
        console.error('Download failed for report', reportId, ':', err);
        alert('Failed to download report.');
      }
    });
  }

  public parseScheduledExport(scheduledExport: string) {
    try {
      const json = JSON.parse(scheduledExport);
      return {
        done: !!json.done,
        filePath: json.filePath || ''
      };
    } catch (e) {
      console.error('Failed to parse scheduledExport:', e);
      return { done: false, filePath: '' };
    }
  }
}
