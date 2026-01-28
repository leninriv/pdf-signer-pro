export interface FileData {
  file: File;
  name: string;
  size: number;
  type: string;
}

export interface CertificateInfo {
  commonName: string;
  organization: string;
  issuedBy: string;
  validUntil: Date;
}

export enum Step {
  UPLOAD_PDF = 0,
  UPLOAD_CERT = 1,
  SIGNING = 2,
  DOWNLOAD = 3,
}

export interface SigningError {
  message: string;
  details?: string;
}