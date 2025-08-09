import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { NavbarComponent } from '../navbar/navbar.component';
import { CustomerJobSiteService, CustomerJobSite, ApplicableCompany } from '../../services/customer-job-site.service';

@Component({
  selector: 'app-customer-job-site',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, NavbarComponent],
  templateUrl: './customer-job-site.component.html',
  styleUrls: ['./customer-job-site.component.css']
})
export class CustomerJobSiteComponent implements OnInit, OnDestroy {
  jobSiteForm: FormGroup;
  jobSites: CustomerJobSite[] = [];
  selectedJobSite: CustomerJobSite | null = null;
  isEditing = false;
  isLoading = false;
  showDeleteButton = false;
  showListButton = true;
  showList = false;
  isSaving = false;
  progressValue = 0;
  searchText = '';
  listData: CustomerJobSite[] = [];
  filteredListData: CustomerJobSite[] = [];
  errorMessage = '';
  successMessage = '';
  
  // Sample data array
  applicableCompanyDetails: ApplicableCompany[] = [];

  private subscriptions = new Subscription();

  constructor(
    private fb: FormBuilder,
    private customerJobSiteService: CustomerJobSiteService
  ) {
    this.jobSiteForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadJobSites();
    this.setupSubscriptions();
    this.initializeSampleData();
    this.updateFormArrays();
    this.setupDemoCodeSync();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private setupSubscriptions(): void {
    const jobSitesSub = this.customerJobSiteService.jobSites$.subscribe(jobSites => {
      this.jobSites = jobSites;
    });

    const selectedJobSiteSub = this.customerJobSiteService.selectedJobSite$.subscribe(jobSite => {
      this.selectedJobSite = jobSite;
      if (jobSite) {
        this.loadJobSiteData(jobSite);
        this.loadJobSiteCompanies(jobSite.HPCustSite_SysID!);
      }
    });

    this.subscriptions.add(jobSitesSub);
    this.subscriptions.add(selectedJobSiteSub);
  }

  public loadJobSites(): void {
    this.isLoading = true;
    const sub = this.customerJobSiteService.getAllJobSites().subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success && response.data) {
          this.customerJobSiteService.setJobSites(response.data);
          this.listData = response.data;
          this.filterTable();
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load job sites: ' + error.message;
      }
    });
    this.subscriptions.add(sub);
  }

  private loadJobSiteData(jobSite: CustomerJobSite): void {
    this.jobSiteForm.patchValue({
      HPCustSite_SysID: jobSite.HPCustSite_SysID,
      HPCustSite_Code: jobSite.HPCustSite_Code,
      HPCustSite_Name: jobSite.HPCustSite_Name,
      HPCustSite_CreaDate: this.toDateInputValue(jobSite.HPCustSite_CreaDate as any),
      HPCustSite_AcDe_Yn: jobSite.HPCustSite_AcDe_Yn,
      HPCustSite_AcDe_SysID: jobSite.HPCustSite_AcDe_SysID,
      HPCustSite_AcDe_Code: jobSite.HPCustSite_AcDe_Code,
      HPCustSite_AcDe_Name: jobSite.HPCustSite_AcDe_Name
    });
    this.isEditing = true;
    this.showDeleteButton = true;
  }

  private loadJobSiteCompanies(siteId: number): void {
    const sub = this.customerJobSiteService.getJobSiteCompanies(siteId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.applicableCompanyDetails = response.data;
          this.updateFormArrays();
        }
      },
      error: (error) => {
        this.errorMessage = 'Failed to load companies: ' + error.message;
      }
    });
    this.subscriptions.add(sub);
  }

  private createForm(): FormGroup {
    return this.fb.group({
      // Customer Site Details (matching Customer Site Creation Master)
      HPCustSite_SysID: [''],
      HPCustSite_Code: ['', Validators.required],
      HPCustSite_Name: ['', Validators.required],
      HPCustSite_CreaDate: [''],
      
      // QR and Bar Code
      HPCustSite_QRCode: ['DEMO-QR'],
      HPCustSite_BarCode: ['DEMO-BAR'],
      
      // Activation & Deactivation
      HPCustSite_AcDe_Yn: ['N'],
      HPCustSite_AcDe_SysID: [''],
      HPCustSite_AcDe_Code: [''],
      HPCustSite_AcDe_Name: [''],
      
      // Form Array for Applicable Companies
      applicableCompanyDetails: this.fb.array([])
    });
  }

  // Form Array Getter
  get applicableCompanyDetailsArray(): FormArray {
    return this.jobSiteForm.get('applicableCompanyDetails') as FormArray;
  }

  private initializeSampleData(): void {
    // Sample Applicable Company Details (matching Customer Site Creation Master)
    this.applicableCompanyDetails = [
      {
        DcpCustSite_SingleCo_SysID: 1001,
        DcpCustSite_SingleCo_Code: '8001',
        DcpCustSite_SingleCo_Name: 'Paradise Global Labour Supply'
      },
      {
        DcpCustSite_SingleCo_SysID: 1002,
        DcpCustSite_SingleCo_Code: '8002',
        DcpCustSite_SingleCo_Name: 'EuroCloud Mena Labour Supply'
      }
    ];
  }

  private updateFormArrays(): void {
    // Update Applicable Company Details
    this.applicableCompanyDetailsArray.clear();
    this.applicableCompanyDetails.forEach(detail => {
      this.applicableCompanyDetailsArray.push(this.createApplicableCompanyGroup(detail));
    });
  }

  private createApplicableCompanyGroup(detail: ApplicableCompany): FormGroup {
    return this.fb.group({
      DcpCustSite_SingleCo_SysID: [detail.DcpCustSite_SingleCo_SysID],
      DcpCustSite_SingleCo_Code: [detail.DcpCustSite_SingleCo_Code],
      DcpCustSite_SingleCo_Name: [detail.DcpCustSite_SingleCo_Name]
    });
  }

  // Button handlers
  onAdd(): void {
    this.resetForm();
    this.showDeleteButton = false;
  }

  onDelete(): void {
    if (this.selectedJobSite && confirm('Are you sure you want to delete this Customer Job Site?')) {
      this.isLoading = true;
      const sub = this.customerJobSiteService.deleteJobSite(this.selectedJobSite.HPCustSite_SysID!).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.success) {
            this.successMessage = 'Customer Job Site deleted successfully';
            this.loadJobSites();
            this.resetForm();
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = 'Failed to delete job site: ' + error.message;
        }
      });
      this.subscriptions.add(sub);
    }
  }

  onList(): void {
    this.showList = true;
    this.showListButton = false;
  }

  onSave(): void {
    if (this.jobSiteForm.valid) {
      this.isSaving = true;
      this.progressValue = 0;
      this.clearMessages();

      const interval = setInterval(() => {
        if (this.progressValue < 90) {
          this.progressValue += 10;
        } else {
          clearInterval(interval);
        }
      }, 100);

      const formData = { ...this.jobSiteForm.value } as any;
      // Convert date string (yyyy-MM-dd) to Date for API
      if (formData.HPCustSite_CreaDate) {
        formData.HPCustSite_CreaDate = new Date(formData.HPCustSite_CreaDate);
      }
      // Read companies from the form array to capture latest edits
      formData.applicableCompanyDetails = this.getCompaniesFromForm();

      if (this.isEditing && this.selectedJobSite) {
        this.updateJobSite(formData);
      } else {
        this.createJobSite(formData);
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  private createJobSite(jobSiteData: CustomerJobSite): void {
    const sub = this.customerJobSiteService.createJobSite(jobSiteData).subscribe({
      next: (response) => {
        this.progressValue = 100;
        setTimeout(() => {
          this.isSaving = false;
          this.progressValue = 0;
          if (response.success) {
            this.successMessage = 'Customer Job Site created successfully';
            this.loadJobSites();
            this.resetFormFieldsOnly();
          }
        }, 500);
      },
      error: (error) => {
        this.isSaving = false;
        this.progressValue = 0;
        this.errorMessage = 'Failed to create job site: ' + error.message;
      }
    });
    this.subscriptions.add(sub);
  }

  private updateJobSite(jobSiteData: CustomerJobSite): void {
    const sub = this.customerJobSiteService.updateJobSite(this.selectedJobSite!.HPCustSite_SysID!, jobSiteData).subscribe({
      next: (response) => {
        this.progressValue = 100;
        setTimeout(() => {
          this.isSaving = false;
          this.progressValue = 0;
          if (response.success) {
            this.successMessage = 'Customer Job Site updated successfully';
            this.loadJobSites();
          }
        }, 500);
      },
      error: (error) => {
        this.isSaving = false;
        this.progressValue = 0;
        this.errorMessage = 'Failed to update job site: ' + error.message;
      }
    });
    this.subscriptions.add(sub);
  }

  onCancel(): void {
    this.resetForm();
  }

  private resetForm(): void {
    this.jobSiteForm.reset();
    this.jobSiteForm.patchValue({
      HPCustSite_AcDe_Yn: 'N',
      HPCustSite_QRCode: 'DEMO-QR',
      HPCustSite_BarCode: 'DEMO-BAR'
    });
    this.initializeSampleData();
    this.updateFormArrays();
  }

  // Table row management for Applicable Companies
  addApplicableCompanyRow(): void {
    const newCompany: ApplicableCompany = {
      DcpCustSite_SingleCo_SysID: null,
      DcpCustSite_SingleCo_Code: '',
      DcpCustSite_SingleCo_Name: ''
    };
    this.applicableCompanyDetailsArray.push(this.createApplicableCompanyGroup(newCompany));
  }

  removeApplicableCompanyRow(index: number): void {
    if (confirm('Are you sure you want to remove this company?')) {
      this.applicableCompanyDetailsArray.removeAt(index);
    }
  }

  // Utility methods
  onCheckboxChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const newValue = target.checked ? 'Y' : 'N';
    this.jobSiteForm.patchValue({ 
      HPCustSite_AcDe_Yn: newValue 
    });
  }

  onDateChange(controlName: string, event: Event): void {
    const target = event.target as HTMLInputElement;
    const value = target?.value || '';
    this.jobSiteForm.patchValue({
      [controlName]: value
    });
  }

  // List functionality
  displayList(): void {
    this.showList = true;
    this.showListButton = false;
  }

  back(): void {
    this.showList = false;
    this.showListButton = true;
  }

  filterTable(): void {
    const query = this.searchText?.toLowerCase() || '';
    this.filteredListData = this.listData.filter(item => {
      return (item.HPCustSite_Code || '').toLowerCase().includes(query) ||
             (item.HPCustSite_Name || '').toLowerCase().includes(query);
    });
  }

  // Utility methods
  private resetFormFieldsOnly(): void {
    this.jobSiteForm.patchValue({
      HPCustSite_SysID: '',
      HPCustSite_Code: '',
      HPCustSite_Name: '',
      HPCustSite_AcDe_Yn: 'N',
      HPCustSite_AcDe_SysID: '',
      HPCustSite_AcDe_Code: '',
      HPCustSite_AcDe_Name: '',
      HPCustSite_QRCode: 'DEMO-QR',
      HPCustSite_BarCode: 'DEMO-BAR'
    });
    this.isEditing = false;
    this.selectedJobSite = null;
    this.showDeleteButton = false;
  }

  private toDateInputValue(date: any): string {
    if (!date) return '';
    const d: Date = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return '';
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  private setupDemoCodeSync(): void {
    const codeCtrl = this.jobSiteForm.get('HPCustSite_Code');
    const qrCtrl = this.jobSiteForm.get('HPCustSite_QRCode');
    const barCtrl = this.jobSiteForm.get('HPCustSite_BarCode');
    codeCtrl?.valueChanges.subscribe((code: string) => {
      const safe = (code || '').toString().trim();
      qrCtrl?.setValue(safe ? `QR-${safe}` : 'DEMO-QR', { emitEvent: false });
      barCtrl?.setValue(safe ? `BAR-${safe}` : 'DEMO-BAR', { emitEvent: false });
    });
  }

  // Dynamic demo image URLs for QR and Bar codes
  get qrImageUrl(): string {
    const value: string = this.jobSiteForm.get('HPCustSite_QRCode')?.value || 'DEMO-QR';
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(value)}`;
  }

  get barImageUrl(): string {
    const value: string = this.jobSiteForm.get('HPCustSite_BarCode')?.value || 'DEMO-BAR';
    return `https://barcode.tec-it.com/barcode.ashx?data=${encodeURIComponent(value)}&code=Code128&translate-esc=on`;
  }

  private getCompaniesFromForm(): ApplicableCompany[] {
    const companies: ApplicableCompany[] = [];
    this.applicableCompanyDetailsArray.controls.forEach(ctrl => {
      const item: ApplicableCompany = {
        DcpCustSite_SingleCo_SysID: ctrl.get('DcpCustSite_SingleCo_SysID')?.value ?? null,
        DcpCustSite_SingleCo_Code: (ctrl.get('DcpCustSite_SingleCo_Code')?.value || '').toString().trim(),
        DcpCustSite_SingleCo_Name: (ctrl.get('DcpCustSite_SingleCo_Name')?.value || '').toString().trim()
      };
      if (item.DcpCustSite_SingleCo_Code) {
        companies.push(item);
      }
    });
    return companies;
  }

  private markFormGroupTouched(): void {
    Object.keys(this.jobSiteForm.controls).forEach(key => {
      const control = this.jobSiteForm.get(key);
      control?.markAsTouched();
    });
  }

  public clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  onJobSiteSelect(jobSite: CustomerJobSite): void {
    this.customerJobSiteService.setSelectedJobSite(jobSite);
    this.clearMessages();
  }
}
