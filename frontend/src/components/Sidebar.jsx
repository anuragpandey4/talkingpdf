import React from 'react';
import { BookOpen, FileText, Database } from 'lucide-react';
import FileUploader from './FileUploader';
import { motion } from 'framer-motion';

export default function Sidebar({ onUploadSuccess, activeDoc }) {
  return (
    <aside className="w-80 h-screen border-r border-border bg-background/95 glass flex flex-col hidden md:flex shrink-0">
      <div className="p-6 flex items-center gap-3 border-b border-border">
        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
          <BookOpen size={20} />
        </div>
        <h1 className="text-xl font-bold tracking-tight">Talking PDF</h1>
      </div>

      <div className="p-6 flex-1 flex flex-col gap-6 overflow-y-auto">
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Upload Document</h2>
          <FileUploader onUploadSuccess={onUploadSuccess} />
        </div>

        {activeDoc && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1"
          >
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Active Document</h2>
            <div className="p-3 rounded-lg bg-secondary/50 border border-border flex items-start gap-3">
              <FileText className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="overflow-hidden">
                <p className="text-sm font-medium truncate" title={activeDoc.name}>
                  {activeDoc.name}
                </p>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <Database size={12} />
                  {activeDoc.chunks} chunks embedded
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <div className="p-6 border-t border-border mt-auto">
        <div className="text-xs text-muted-foreground text-center">
          Powered by Gemini & Qdrant
        </div>
      </div>
    </aside>
  );
}
