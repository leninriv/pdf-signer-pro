import React, { useRef, useState } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, X } from 'lucide-react';

interface DropZoneProps {
  label: string;
  accept: string;
  file: File | null;
  onFileSelect: (file: File) => void;
  onClear: () => void;
  icon?: React.ReactNode;
  description?: string;
  error?: string;
}

const DropZone: React.FC<DropZoneProps> = ({ 
  label, 
  accept, 
  file, 
  onFileSelect, 
  onClear,
  icon,
  description,
  error
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      onFileSelect(droppedFile);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      
      {!file ? (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          className={`
            relative border-2 border-dashed rounded-xl p-8 transition-all cursor-pointer flex flex-col items-center justify-center text-center
            ${isDragOver 
              ? 'border-indigo-500 bg-indigo-50' 
              : error 
                ? 'border-red-300 bg-red-50 hover:bg-red-100' 
                : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'
            }
          `}
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept={accept}
            onChange={handleChange}
          />
          <div className={`p-3 rounded-full mb-3 ${error ? 'bg-red-100 text-red-500' : 'bg-indigo-100 text-indigo-600'}`}>
            {icon || <Upload size={24} />}
          </div>
          <p className="text-base font-semibold text-gray-900">
            Haz clic o arrastra un archivo aquí
          </p>
          {description && (
            <p className="text-sm text-gray-500 mt-1">{description}</p>
          )}
          {error && (
            <p className="text-sm text-red-600 mt-2 flex items-center justify-center gap-1">
              <AlertCircle size={14} /> {error}
            </p>
          )}
        </div>
      ) : (
        <div className="relative overflow-hidden bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex items-center gap-4 animate-fade-in">
           <div className="p-3 bg-green-100 text-green-600 rounded-full">
             <FileText size={24} />
           </div>
           <div className="flex-1 min-w-0">
             <p className="text-sm font-medium text-gray-900 truncate">
               {file.name}
             </p>
             <p className="text-xs text-gray-500">
               {(file.size / 1024 / 1024).toFixed(2)} MB
             </p>
           </div>
           <button 
             onClick={onClear}
             className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
           >
             <X size={20} />
           </button>
           <div className="absolute bottom-0 left-0 h-1 bg-green-500 w-full" />
        </div>
      )}
    </div>
  );
};

export default DropZone;