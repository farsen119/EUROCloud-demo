export interface Agency {
  HPAgency_SysID?: number;
  HPAgency_Code: string;
  HPAgency_Name: string;
  HPAgency_AcDe_Yn: string;
  HPAgency_AcDe_SysID?: number;
  HPAgency_AcDe_Code?: string;
  HPAgency_AcDe_Name?: string;
}

export interface ApplicableCompany {
  DcpAgency_GridSysID?: number;
  DcpAgency_SingleCo_SysID: number;
  DcpAgency_SingleCo_Code: string;
  DcpAgency_SingleCo_Name: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  count?: number;
}
