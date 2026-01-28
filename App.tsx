import React, { useState } from 'react';
import { FileText, Key, CheckCircle2, Download, ShieldCheck, AlertTriangle, RefreshCw, FileSignature } from 'lucide-react';
import DropZone from './components/DropZone';
import PasswordModal from './components/PasswordModal';
import { verifyCertificate, signPdfDocument } from './services/pdfService';
import { CertificateInfo } from './types';

function App() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [p12File, setP12File] = useState<File | null>(null);
  const [signedPdfBytes, setSignedPdfBytes] = useState<Uint8Array | null>(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [certInfo, setCertInfo] = useState<CertificateInfo | null>(null);

  const handlePdfSelect = (file: File) => {
    if (file.type !== 'application/pdf') {
      setError('Por favor sube un archivo PDF válido.');
      return;
    }
    setPdfFile(file);
    setError(null);
    setSignedPdfBytes(null);
  };

  const handleP12Select = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'p12' && ext !== 'pfx') {
        setError('Por favor sube un certificado válido (.p12 o .pfx).');
        return;
    }
    setP12File(file);
    setError(null);
    setSignedPdfBytes(null);
  };

  const initiateSigning = () => {
    if (!pdfFile || !p12File) {
        setError("Por favor carga ambos archivos primero.");
        return;
    }
    setShowPasswordModal(true);
  };

  const handleSign = async (password: string) => {
    if (!pdfFile || !p12File) return;

    setIsProcessing(true);
    setError(null);

    try {
      // 1. Verify Certificate and Get Info
      const info = await verifyCertificate(p12File, password);
      setCertInfo(info);
      
      // 2. Sign PDF
      const signedBytes = await signPdfDocument(pdfFile, info);
      setSignedPdfBytes(signedBytes);
      
      setShowPasswordModal(false);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Ocurrió un error desconocido al firmar.");
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadSignedPdf = () => {
    if (!signedPdfBytes) return;
    
    const blob = new Blob([signedPdfBytes], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const originalName = pdfFile?.name.replace('.pdf', '') || 'document';
    link.download = `${originalName}_firmado.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const resetApp = () => {
      setPdfFile(null);
      setP12File(null);
      setSignedPdfBytes(null);
      setCertInfo(null);
      setError(null);
  };

  const isReadyToSign = !!pdfFile && !!p12File && !signedPdfBytes;

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white shadow-lg shadow-indigo-200">
              <FileSignature size={24} />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
              PDF Signer Pro
            </h1>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 text-green-700 border border-green-100">
                <ShieldCheck size={14} />
                Procesamiento local seguro
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        
        <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-4">
              Firma tus documentos con confianza
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Sube tu documento PDF y tu firma digital (.p12) para certificar tus archivos de forma segura sin que tus datos salgan de tu dispositivo.
            </p>
        </div>

        {/* Status Messages */}
        {error && (
            <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 animate-fade-in">
                <AlertTriangle className="text-red-500 shrink-0 mt-0.5" />
                <div className="text-sm text-red-800">
                    <p className="font-semibold">Error</p>
                    <p>{error}</p>
                </div>
                <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600"><XIcon /></button>
            </div>
        )}

        {/* Success State */}
        {signedPdfBytes && certInfo ? (
            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden animate-fade-in">
                <div className="bg-green-600 p-8 text-center text-white">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle2 size={32} className="text-white" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">¡Documento Firmado Exitosamente!</h3>
                    <p className="text-green-100">Tu documento ha sido certificado correctamente.</p>
                </div>
                
                <div className="p-8">
                    <div className="bg-gray-50 rounded-xl p-6 mb-8 border border-gray-100">
                        <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Detalles del Certificado</h4>
                        <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Firmado por</dt>
                                <dd className="mt-1 text-base font-semibold text-gray-900">{certInfo.commonName}</dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Organización</dt>
                                <dd className="mt-1 text-base font-semibold text-gray-900">{certInfo.organization}</dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Emitido por</dt>
                                <dd className="mt-1 text-sm text-gray-900">{certInfo.issuedBy}</dd>
                            </div>
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Válido hasta</dt>
                                <dd className="mt-1 text-sm text-gray-900">{certInfo.validUntil.toLocaleDateString()}</dd>
                            </div>
                        </dl>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4">
                        <button 
                            onClick={downloadSignedPdf}
                            className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-lg shadow-indigo-200 transform hover:-translate-y-0.5"
                        >
                            <Download size={20} />
                            Descargar PDF Firmado
                        </button>
                        <button 
                            onClick={resetApp}
                            className="flex items-center justify-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold py-3 px-6 rounded-xl transition-all"
                        >
                            <RefreshCw size={20} />
                            Firmar Otro
                        </button>
                    </div>
                </div>
            </div>
        ) : (
            /* Upload Steps */
            <div className="space-y-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                    <div className="flex items-center gap-3 mb-6">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${pdfFile ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>1</div>
                        <h3 className="font-semibold text-lg text-gray-900">Documento PDF</h3>
                    </div>
                    <DropZone 
                        label="Sube el archivo PDF a firmar" 
                        accept=".pdf"
                        file={pdfFile}
                        onFileSelect={handlePdfSelect}
                        onClear={() => setPdfFile(null)}
                        icon={<FileText size={24} />}
                        description="Máximo 10MB. Solo formato PDF."
                    />
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                    <div className="flex items-center gap-3 mb-6">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${p12File ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>2</div>
                        <h3 className="font-semibold text-lg text-gray-900">Firma Digital</h3>
                    </div>
                    <DropZone 
                        label="Sube tu archivo de firma (.p12 o .pfx)" 
                        accept=".p12,.pfx"
                        file={p12File}
                        onFileSelect={handleP12Select}
                        onClear={() => setP12File(null)}
                        icon={<Key size={24} />}
                        description="Tu archivo de certificado personal."
                    />
                </div>

                <div className="flex justify-end pt-4">
                    <button
                        onClick={initiateSigning}
                        disabled={!isReadyToSign}
                        className="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-200 disabled:shadow-none flex items-center justify-center gap-2 text-lg"
                    >
                        <ShieldCheck size={20} />
                        Continuar para Firmar
                    </button>
                </div>
            </div>
        )}
      </main>

      <PasswordModal
        isOpen={showPasswordModal}
        onClose={() => {
            setShowPasswordModal(false);
            setIsProcessing(false);
            setError(null);
        }}
        onSubmit={handleSign}
        isProcessing={isProcessing}
        error={error}
      />
    </div>
  );
}

const XIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
)

export default App;