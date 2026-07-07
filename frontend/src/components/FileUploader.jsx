import React, { useCallback, useState } from 'react';
import { UploadCloud, FileText, Loader2, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FileUploader({ onUploadSuccess }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null); // 'success' | 'error' | null
  const [fileName, setFileName] = useState('');

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const uploadFile = async (file) => {
    if (!file || file.type !== 'application/pdf') {
      alert("Please upload a valid PDF file.");
      return;
    }

    setFileName(file.name);
    setIsUploading(true);
    setUploadStatus(null);

    const formData = new FormData();
    formData.append('pdf', file);

    try {
      // We assume the backend is running on port 3000
      const res = await fetch('http://localhost:3000/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setUploadStatus('success');
        onUploadSuccess(file.name, data.chunksCount);
      } else {
        setUploadStatus('error');
      }
    } catch (err) {
      console.error(err);
      setUploadStatus('error');
    } finally {
      setIsUploading(false);
      setTimeout(() => {
        if(uploadStatus !== 'error') setUploadStatus(null);
      }, 3000);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    uploadFile(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    uploadFile(file);
  };

  return (
    <div className="w-full">
      <label
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300 ease-in-out
          ${isDragging ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50 hover:bg-muted/50'}
          ${uploadStatus === 'success' ? 'border-green-500/50 bg-green-500/5' : ''}
          ${uploadStatus === 'error' ? 'border-red-500/50 bg-red-500/5' : ''}
        `}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
          <AnimatePresence mode="wait">
            {isUploading ? (
              <motion.div
                key="uploading"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center"
              >
                <Loader2 className="w-8 h-8 mb-3 text-primary animate-spin" />
                <p className="text-sm text-muted-foreground">Uploading {fileName}...</p>
              </motion.div>
            ) : uploadStatus === 'success' ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center"
              >
                <CheckCircle2 className="w-8 h-8 mb-3 text-green-500" />
                <p className="text-sm text-green-500 font-medium">Ready to chat!</p>
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center"
              >
                <UploadCloud className="w-8 h-8 mb-3 text-muted-foreground" />
                <p className="mb-2 text-sm font-semibold text-foreground">
                  Click to upload <span className="font-normal text-muted-foreground">or drag and drop</span>
                </p>
                <p className="text-xs text-muted-foreground">PDF files only (Max 10MB)</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <input 
          type="file" 
          className="hidden" 
          accept="application/pdf"
          onChange={handleFileChange} 
          disabled={isUploading}
        />
      </label>
    </div>
  );
}
