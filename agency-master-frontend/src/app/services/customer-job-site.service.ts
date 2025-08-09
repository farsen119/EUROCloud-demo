import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';

export interface CustomerJobSite {
  HPCustSite_SysID?: number;
  HPCustSite_Code: string;
  HPCustSite_Name: string;
  HPCustSite_CreaDate?: Date;
  HPCustSite_QRCode?: string;
  HPCustSite_BarCode?: string;
  HPCustSite_AcDe_Yn?: string;
  HPCustSite_AcDe_SysID?: number;
  HPCustSite_AcDe_Code?: string;
  HPCustSite_AcDe_Name?: string;
  applicableCompanyDetails?: ApplicableCompany[];
}

export interface ApplicableCompany {
  DcpCustSite_SingleCo_SysID?: number | null;
  DcpCustSite_SingleCo_Code: string;
  DcpCustSite_SingleCo_Name: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  count?: number;
}

@Injectable({
  providedIn: 'root'
})
export class CustomerJobSiteService {
  private readonly baseUrl = 'http://localhost:3001/api/customer-job-site';
  private httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  // State management
  private jobSitesSubject = new BehaviorSubject<CustomerJobSite[]>([]);
  private selectedJobSiteSubject = new BehaviorSubject<CustomerJobSite | null>(null);

  public jobSites$ = this.jobSitesSubject.asObservable();
  public selectedJobSite$ = this.selectedJobSiteSubject.asObservable();

  constructor(private http: HttpClient) { }

  // Get all job sites
  getAllJobSites(): Observable<ApiResponse<CustomerJobSite[]>> {
    return this.http.get<ApiResponse<CustomerJobSite[]>>(this.baseUrl);
  }

  // Get job site by ID
  getJobSiteById(id: number): Observable<ApiResponse<CustomerJobSite>> {
    return this.http.get<ApiResponse<CustomerJobSite>>(`${this.baseUrl}/${id}`);
  }

  // Get companies for a specific job site
  getJobSiteCompanies(siteId: number): Observable<ApiResponse<ApplicableCompany[]>> {
    return this.http.get<ApiResponse<ApplicableCompany[]>>(`${this.baseUrl}/${siteId}/companies`);
  }

  // Create new job site
  createJobSite(jobSite: CustomerJobSite): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(this.baseUrl, jobSite, this.httpOptions);
  }

  // Update job site
  updateJobSite(id: number, jobSite: CustomerJobSite): Observable<ApiResponse<any>> {
    return this.http.put<ApiResponse<any>>(`${this.baseUrl}/${id}`, jobSite, this.httpOptions);
  }

  // Delete job site
  deleteJobSite(id: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/${id}`);
  }

  // Add company to job site
  addCompanyToJobSite(siteId: number, company: ApplicableCompany): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/${siteId}/companies`, company, this.httpOptions);
  }

  // Remove company from job site
  removeCompanyFromJobSite(siteId: number, companySysId: number): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/${siteId}/companies/${companySysId}`);
  }

  // State management methods
  setJobSites(jobSites: CustomerJobSite[]): void {
    this.jobSitesSubject.next(jobSites);
  }

  setSelectedJobSite(jobSite: CustomerJobSite | null): void {
    this.selectedJobSiteSubject.next(jobSite);
  }

  getJobSites(): CustomerJobSite[] {
    return this.jobSitesSubject.value;
  }

  getSelectedJobSite(): CustomerJobSite | null {
    return this.selectedJobSiteSubject.value;
  }
}
