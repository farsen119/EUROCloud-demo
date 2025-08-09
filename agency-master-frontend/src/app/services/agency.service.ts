import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { Agency, ApplicableCompany, ApiResponse } from '../models/agency.model';

@Injectable({
  providedIn: 'root'
})
export class AgencyService {
  private readonly baseUrl = 'http://localhost:3001/api/agency';
  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  // BehaviorSubject to manage state
  private agenciesSubject = new BehaviorSubject<Agency[]>([]);
  public agencies$ = this.agenciesSubject.asObservable();

  private selectedAgencySubject = new BehaviorSubject<Agency | null>(null);
  public selectedAgency$ = this.selectedAgencySubject.asObservable();

  constructor(private http: HttpClient) {}

  // Agency CRUD operations
  getAllAgencies(): Observable<ApiResponse<Agency[]>> {
    return this.http.get<ApiResponse<Agency[]>>(this.baseUrl);
  }

  getAgencyById(id: number): Observable<ApiResponse<Agency>> {
    return this.http.get<ApiResponse<Agency>>(`${this.baseUrl}/${id}`);
  }

  createAgency(agency: Agency): Observable<ApiResponse<Agency>> {
    return this.http.post<ApiResponse<Agency>>(this.baseUrl, agency, this.httpOptions);
  }

  updateAgency(id: number, agency: Agency): Observable<ApiResponse<Agency>> {
    return this.http.put<ApiResponse<Agency>>(`${this.baseUrl}/${id}`, agency, this.httpOptions);
  }

  deleteAgency(id: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/${id}`);
  }

  // Company operations
  getAgencyCompanies(agencyId: number): Observable<ApiResponse<ApplicableCompany[]>> {
    return this.http.get<ApiResponse<ApplicableCompany[]>>(`${this.baseUrl}/${agencyId}/companies`);
  }

  addCompanyToAgency(agencyId: number, company: ApplicableCompany): Observable<ApiResponse<ApplicableCompany>> {
    return this.http.post<ApiResponse<ApplicableCompany>>(
      `${this.baseUrl}/${agencyId}/companies`, 
      company, 
      this.httpOptions
    );
  }

  removeCompanyFromAgency(agencyId: number, companyId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/${agencyId}/companies/${companyId}`);
  }

  // State management methods
  setAgencies(agencies: Agency[]): void {
    this.agenciesSubject.next(agencies);
  }

  setSelectedAgency(agency: Agency | null): void {
    this.selectedAgencySubject.next(agency);
  }

  getCurrentAgencies(): Agency[] {
    return this.agenciesSubject.value;
  }

  getCurrentSelectedAgency(): Agency | null {
    return this.selectedAgencySubject.value;
  }

  // Utility methods
  refreshAgencies(): void {
    this.getAllAgencies().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.setAgencies(response.data);
        }
      },
      error: (error) => {
        // Silent error handling
      }
    });
  }
}
