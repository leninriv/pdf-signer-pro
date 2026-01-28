import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import forge from 'node-forge';
import { CertificateInfo } from '../types';

// Helper to read file as ArrayBuffer
const readFileAsArrayBuffer = (file: File): Promise<ArrayBuffer> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
};

// Helper to read file as BinaryString (for forge)
const readFileAsBinaryString = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsBinaryString(file);
  });
};

/**
 * Parses a PKCS#12 (.p12) file to verify the password and extract certificate details.
 * Note: This runs entirely in the browser.
 */
export const verifyCertificate = async (file: File, password: string): Promise<CertificateInfo> => {
  try {
    const p12Der = await readFileAsBinaryString(file);
    const p12Asn1 = forge.asn1.fromDer(p12Der);
    
    // Attempt to decrypt the P12 with the password
    const p12 = forge.pkcs12.pkcs12FromAsn1(p12Asn1, password);
    
    // Get the bags (keys/certs)
    const bags = p12.getBags({ bagType: forge.pki.oids.certBag });
    const certBag = bags[forge.pki.oids.certBag]?.[0];

    if (!certBag) {
      throw new Error("No se encontró ningún certificado en el archivo .p12");
    }

    const cert = certBag.cert;
    if (!cert) {
        throw new Error("Certificado inválido.");
    }

    // Extract common name and organization
    const commonName = cert.subject.getField('CN')?.value || 'Desconocido';
    const organization = cert.subject.getField('O')?.value || 'Desconocido';
    const issuedBy = cert.issuer.getField('CN')?.value || 'Desconocido';
    const validUntil = cert.validity.notAfter;

    return {
      commonName: Array.isArray(commonName) ? commonName[0] : commonName,
      organization: Array.isArray(organization) ? organization[0] : organization,
      issuedBy: Array.isArray(issuedBy) ? issuedBy[0] : issuedBy,
      validUntil
    };

  } catch (error: any) {
    console.error("Error parsing P12:", error);
    if (error.message && error.message.includes('password')) {
       throw new Error("La contraseña es incorrecta.");
    }
    throw new Error("No se pudo leer el archivo de firma. Asegúrese de que sea un .p12 válido y la contraseña sea correcta.");
  }
};

/**
 * Adds a visual signature stamp to the PDF.
 * Real cryptographic signing (PAdES) in pure client-side JS is extremely complex.
 * This function validates the certificate via password and places a "Certified" stamp.
 */
export const signPdfDocument = async (
  pdfFile: File, 
  certInfo: CertificateInfo
): Promise<Uint8Array> => {
  const pdfBuffer = await readFileAsArrayBuffer(pdfFile);
  const pdfDoc = await PDFDocument.load(pdfBuffer);
  
  // Embed a font
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Get pages
  const pages = pdfDoc.getPages();
  const lastPage = pages[pages.length - 1]; // Sign the last page
  const { width } = lastPage.getSize();

  // Draw the stamp box
  const stampWidth = 300;
  const stampHeight = 80;
  const x = width - stampWidth - 50;
  const y = 50; // Bottom right

  // Draw background rectangle for signature
  lastPage.drawRectangle({
    x,
    y,
    width: stampWidth,
    height: stampHeight,
    color: rgb(0.95, 0.95, 0.95),
    borderColor: rgb(0.2, 0.2, 0.8),
    borderWidth: 2,
  });

  // Draw Header
  lastPage.drawText('Firmado Digitalmente', {
    x: x + 10,
    y: y + stampHeight - 20,
    size: 10,
    font: fontBold,
    color: rgb(0.2, 0.2, 0.8),
  });

  // Draw Name
  lastPage.drawText(`Nombre: ${certInfo.commonName}`, {
    x: x + 10,
    y: y + stampHeight - 35,
    size: 9,
    font: font,
    color: rgb(0, 0, 0),
  });

   // Draw Org
   lastPage.drawText(`Organización: ${certInfo.organization}`, {
    x: x + 10,
    y: y + stampHeight - 48,
    size: 9,
    font: font,
    color: rgb(0, 0, 0),
  });

  // Draw Date
  const dateStr = new Date().toLocaleString('es-ES');
  lastPage.drawText(`Fecha: ${dateStr}`, {
    x: x + 10,
    y: y + stampHeight - 61,
    size: 9,
    font: font,
    color: rgb(0.4, 0.4, 0.4),
  });

  // Save the PDF
  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
};