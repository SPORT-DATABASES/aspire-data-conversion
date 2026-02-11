"use client";

import { useCallback, useState, useRef } from "react";
import { Upload } from "lucide-react";

interface FileUploaderProps {
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  label: string;
}

export default function FileUploader({
  accept,
  multiple = false,
  onFiles,
  label,
}: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileNames, setFileNames] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const fileArray = Array.from(files);
      setFileNames(fileArray.map((f) => f.name));
      onFiles(fileArray);
    },
    [onFiles]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
        isDragging
          ? "border-aspire-gold bg-aspire-gold/5"
          : "border-gray-300 hover:border-aspire-blue/50"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => handleFiles(e.target.files)}
        className="hidden"
      />
      <Upload className="w-10 h-10 mx-auto mb-3 text-aspire-gray" />
      <p className="text-sm font-medium text-aspire-dark">{label}</p>
      <p className="text-xs text-aspire-gray mt-1">
        Drag & drop or click to browse
      </p>
      {fileNames.length > 0 && (
        <div className="mt-3 space-y-1">
          {fileNames.map((name) => (
            <p
              key={name}
              className="text-xs text-aspire-blue bg-aspire-blue/5 rounded px-2 py-1 inline-block mr-1"
            >
              {name}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
