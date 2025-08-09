import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { Subscription } from 'rxjs';

import { AgencyService } from '../../services/agency.service';
import { Agency, ApplicableCompany } from '../../models/agency.model';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'app-agency-master',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NavbarComponent],
  templateUrl: './agency-master.component.html',
  styleUrls: ['./agency-master.component.css']
})
export class AgencyMasterComponent implements OnInit, OnDestroy {
  agencyForm: FormGroup;
  agencies: Agency[] = [];
  companies: ApplicableCompany[] = [];
  selectedAgency: Agency | null = null;
  isEditing = false;
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  private subscriptions = new Subscription();

  constructor(
    private fb: FormBuilder,
    private agencyService: AgencyService  // Using real service now
  ) {
    this.agencyForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadAgencies();
    this.setupSubscriptions();
    this.addSampleCompanies(); // Show sample companies by default
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      HPAgency_SysID: [''],
      HPAgency_Code: ['', [Validators.required, Validators.maxLength(100)]],
      HPAgency_Name: ['', [Validators.required, Validators.maxLength(250)]],
      HPAgency_AcDe_Yn: ['N'],
      HPAgency_AcDe_SysID: [''],
      HPAgency_AcDe_Code: [''],
      HPAgency_AcDe_Name: [''],
      companies: this.fb.array([])
    });
  }

  private setupSubscriptions(): void {
    const agenciesSub = this.agencyService.agencies$.subscribe(agencies => {
      this.agencies = agencies;
    });

    const selectedAgencySub = this.agencyService.selectedAgency$.subscribe(agency => {
      this.selectedAgency = agency;
      if (agency) {
        this.loadAgencyData(agency);
        this.loadAgencyCompanies(agency.HPAgency_SysID!);
      }
    });

    this.subscriptions.add(agenciesSub);
    this.subscriptions.add(selectedAgencySub);
  }

  public loadAgencies(): void {
    this.isLoading = true;
    const sub = this.agencyService.getAllAgencies().subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success && response.data) {
          this.agencyService.setAgencies(response.data);
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load agencies: ' + error.message;
      }
    });
    this.subscriptions.add(sub);
  }

  private loadAgencyData(agency: Agency): void {
    this.agencyForm.patchValue({
      HPAgency_SysID: agency.HPAgency_SysID,
      HPAgency_Code: agency.HPAgency_Code,
      HPAgency_Name: agency.HPAgency_Name,
      HPAgency_AcDe_Yn: agency.HPAgency_AcDe_Yn,
      HPAgency_AcDe_SysID: agency.HPAgency_AcDe_SysID,
      HPAgency_AcDe_Code: agency.HPAgency_AcDe_Code,
      HPAgency_AcDe_Name: agency.HPAgency_AcDe_Name
    });
    this.isEditing = true;
  }

  private loadAgencyCompanies(agencyId: number): void {
    const sub = this.agencyService.getAgencyCompanies(agencyId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.companies = response.data;
          this.updateCompaniesFormArray();
        }
      },
      error: (error) => {
        this.errorMessage = 'Failed to load companies: ' + error.message;
      }
    });
    this.subscriptions.add(sub);
  }

  get companiesFormArray(): FormArray {
    return this.agencyForm.get('companies') as FormArray;
  }

  private updateCompaniesFormArray(): void {
    const companiesArray = this.companiesFormArray;
    companiesArray.clear();

    this.companies.forEach(company => {
      const companyGroup = this.fb.group({
        DcpAgency_SingleCo_SysID: [company.DcpAgency_SingleCo_SysID],
        DcpAgency_SingleCo_Code: [company.DcpAgency_SingleCo_Code],
        DcpAgency_SingleCo_Name: [company.DcpAgency_SingleCo_Name]
      });
      companiesArray.push(companyGroup);
    });
  }

  onAgencySelect(agency: Agency): void {
    this.agencyService.setSelectedAgency(agency);
    this.clearMessages();
  }

  onAdd(): void {
    this.resetForm();
    this.isEditing = false;
    this.agencyService.setSelectedAgency(null);
    this.clearMessages();
    this.addSampleCompanies();
  }

  onEdit(): void {
    if (this.selectedAgency) {
      this.isEditing = true;
      this.clearMessages();
    }
  }

  onDelete(): void {
    if (this.selectedAgency && confirm('Are you sure you want to delete this agency?')) {
      this.isLoading = true;
      const sub = this.agencyService.deleteAgency(this.selectedAgency.HPAgency_SysID!).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.success) {
            this.successMessage = 'Agency deleted successfully';
            this.loadAgencies();
            this.resetForm();
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = 'Failed to delete agency: ' + error.message;
        }
      });
      this.subscriptions.add(sub);
    }
  }

  onSave(): void {
    if (this.agencyForm.valid) {
      this.isLoading = true;
      const formData = this.agencyForm.value;
      
      if (this.isEditing && this.selectedAgency) {
        this.updateAgency(formData);
      } else {
        this.createAgency(formData);
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  private createAgency(agencyData: Agency): void {
    const sub = this.agencyService.createAgency(agencyData).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.successMessage = 'Agency created successfully';
          this.loadAgencies();
          // Don't reset form to preserve company data
          // Just reset agency fields but keep companies
          this.resetAgencyFieldsOnly();
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to create agency: ' + error.message;
      }
    });
    this.subscriptions.add(sub);
  }

  private updateAgency(agencyData: Agency): void {
    const sub = this.agencyService.updateAgency(this.selectedAgency!.HPAgency_SysID!, agencyData).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.successMessage = 'Agency updated successfully';
          this.loadAgencies();
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to update agency: ' + error.message;
      }
    });
    this.subscriptions.add(sub);
  }

  onCancel(): void {
    this.resetAgencyFieldsOnly(); // Preserve company data on cancel
    this.clearMessages();
  }

  onAddCompany(): void {
    const newCompany = this.fb.group({
      DcpAgency_SingleCo_SysID: ['', Validators.required],
      DcpAgency_SingleCo_Code: ['', Validators.required],
      DcpAgency_SingleCo_Name: ['', Validators.required]
    });
    this.companiesFormArray.push(newCompany);
  }

  onRemoveCompany(index: number): void {
    const company = this.companiesFormArray.at(index).value;
    
    if (this.selectedAgency && company.DcpAgency_SingleCo_SysID) {
      const sub = this.agencyService.removeCompanyFromAgency(
        this.selectedAgency.HPAgency_SysID!,
        company.DcpAgency_SingleCo_SysID
      ).subscribe({
        next: (response) => {
          if (response.success) {
            this.companiesFormArray.removeAt(index);
            this.companies.splice(index, 1);
            this.successMessage = 'Company removed successfully';
          }
        },
        error: (error) => {
          this.errorMessage = 'Failed to remove company: ' + error.message;
        }
      });
      this.subscriptions.add(sub);
    } else {
      this.companiesFormArray.removeAt(index);
    }
  }

  onSaveCompany(index: number): void {
    const companyControl = this.companiesFormArray.at(index);
    if (companyControl.valid && this.selectedAgency) {
      const companyData = companyControl.value;
      
      const sub = this.agencyService.addCompanyToAgency(this.selectedAgency.HPAgency_SysID!, companyData).subscribe({
        next: (response) => {
          if (response.success) {
            this.successMessage = 'Company added successfully';
            this.loadAgencyCompanies(this.selectedAgency!.HPAgency_SysID!);
          }
        },
        error: (error) => {
          this.errorMessage = 'Failed to add company: ' + error.message;
        }
      });
      this.subscriptions.add(sub);
    }
  }

  private resetForm(): void {
    this.agencyForm.reset();
    this.agencyForm.patchValue({
      HPAgency_AcDe_Yn: 'N'
    });
    this.companiesFormArray.clear();
    this.companies = [];
    this.isEditing = false;
    this.selectedAgency = null;
  }

  private resetAgencyFieldsOnly(): void {
    // Reset only agency fields, preserve company data
    this.agencyForm.patchValue({
      HPAgency_SysID: '',
      HPAgency_Code: '',
      HPAgency_Name: '',
      HPAgency_AcDe_Yn: 'N',
      HPAgency_AcDe_SysID: '',
      HPAgency_AcDe_Code: '',
      HPAgency_AcDe_Name: ''
    });
    this.isEditing = false;
    this.selectedAgency = null;
    // Keep the companies array intact
  }

  private markFormGroupTouched(): void {
    Object.keys(this.agencyForm.controls).forEach(key => {
      const control = this.agencyForm.get(key);
      control?.markAsTouched();
    });
  }

  public clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  public onCheckboxChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const newValue = target.checked ? 'Y' : 'N';
    
    this.agencyForm.patchValue({ 
      HPAgency_AcDe_Yn: newValue 
    });
  }

  private addSampleCompanies(): void {
    const sampleCompanies = [
      {
        DcpAgency_SingleCo_SysID: 1001,
        DcpAgency_SingleCo_Code: '8001',
        DcpAgency_SingleCo_Name: 'Paradise Global Labour Supply'
      },
      {
        DcpAgency_SingleCo_SysID: 1002,
        DcpAgency_SingleCo_Code: '8002',
        DcpAgency_SingleCo_Name: 'EuroCloud Manpower Services'
      },
      {
        DcpAgency_SingleCo_SysID: 1003,
        DcpAgency_SingleCo_Code: '8003',
        DcpAgency_SingleCo_Name: 'Hungary Global Solutions'
      },
      {
        DcpAgency_SingleCo_SysID: 1004,
        DcpAgency_SingleCo_Code: '8004',
        DcpAgency_SingleCo_Name: 'Budapest International Staffing'
      },
      {
        DcpAgency_SingleCo_SysID: 1005,
        DcpAgency_SingleCo_Code: '8005',
        DcpAgency_SingleCo_Name: 'Central Europe Workforce'
      }
    ];

    // Clear existing companies
    this.companiesFormArray.clear();
    
    // Add sample companies to the form array
    sampleCompanies.forEach(company => {
      const companyGroup = this.fb.group({
        DcpAgency_SingleCo_SysID: [company.DcpAgency_SingleCo_SysID],
        DcpAgency_SingleCo_Code: [company.DcpAgency_SingleCo_Code],
        DcpAgency_SingleCo_Name: [company.DcpAgency_SingleCo_Name]
      });
      this.companiesFormArray.push(companyGroup);
    });
  }

  // Utility methods for template
  isFieldInvalid(fieldName: string): boolean {
    const field = this.agencyForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.agencyForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return `${fieldName} is required`;
      if (field.errors['maxlength']) return `${fieldName} is too long`;
    }
    return '';
  }
}
