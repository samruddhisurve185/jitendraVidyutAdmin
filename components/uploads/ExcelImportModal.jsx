"use client";

import { Alert, AlertIcon, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import DialogContent, { Dialog, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { TOASTER_POSITION } from "@/config/settings.config";
import { RiCheckboxCircleFill, RiErrorWarningFill } from "@remixicon/react";
import { useQueryClient } from "@tanstack/react-query";
import { Download, Upload, X } from "lucide-react";
import { useState, useRef } from "react";
import { toast } from "sonner";

const ExcelImportModal = ({ open, onClose, uploadMutation, queryKey, templatePath, templateFileName = 'template.xlsx' }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  const queryClient = useQueryClient();

  const mutation = uploadMutation();
  const { mutateAsync: uploadFile, isError, isPending } = mutation;


  const handleTemplateDownload = () => {
    if (!templatePath) {
      toast.error("Template path is not specified");
      return;
    }

    const link = document.createElement('a');
    link.href = templatePath;
    link.download = templateFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file instanceof File) {
      const isExcel = ['.xlsx', '.xls'].some(ext =>
        file.name.toLowerCase().endsWith(ext)
      );

      if (isExcel) {
        setSelectedFile(file);
      } else {
        toast.error("Please select a valid Excel file (.xlsx or .xls)");
      }
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !(selectedFile instanceof File)) {
      toast.error('Please select a valid Excel file');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const data = await uploadFile(formData);

      if (!data) {
        toast.error("Invalid response from server");
        return;
      }

      setSelectedFile(null);
      onClose();

      if (Array.isArray(queryKey) && queryKey.length > 0) {
        queryClient.invalidateQueries({ queryKey });
      }

      const importedCount = data.stats?.imported || 0;
      const skippedCount = data.stats?.skipped || 0;
      const message = data.message || "Import successful";

      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success" >
            <AlertIcon><RiCheckboxCircleFill /></AlertIcon>
            <AlertTitle>
              {message} : {`imported ${importedCount} entries`}
              {skippedCount > 0 && ` (skipped ${skippedCount} duplicate entries)`}
            </AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION }
      );
    } catch (error) {
      const errorMessage = error?.response?.data?.message || "Failed to import data";

      if (Array.isArray(queryKey) && queryKey.length > 0) {
        queryClient.invalidateQueries({ queryKey });
      }

      toast.custom(
        (t) => (
          <Alert variant="mono" icon="error" >
            <AlertIcon><RiErrorWarningFill /></AlertIcon>
            <AlertTitle>{errorMessage}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION }
      );
    }
  };

  return <>
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Import Excel</DialogTitle>
          <DialogDescription className="pt-3">
            Upload your excel file or download our template below.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6">
            <input
              ref={fileInputRef}
              type="file"
              id="excel-file"
              accept=".xlsx, .xls"
              className="hidden"
              onChange={handleFileChange}
            />
            {selectedFile ? (
              <div className="flex items-center gap-2">
                <span className="text-sm">{selectedFile.name}</span>
                <button
                  onClick={handleRemoveFile}
                  className="p-1 hover:bg-gray-100 rounded-full"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <label
                htmlFor="excel-file"
                className="flex flex-col items-center gap-2 cursor-pointer"
              >
                <Upload />
                <span>Click to select Excel file</span>
              </label>
            )}
          </div>
          {isError && (
            <div className="text-red-500 text-sm text-center">
              Upload failed. Please try again.
            </div>
          )}
          {isPending && (
            <div className="text-primary text-sm text-center">
              Uploading...
            </div>
          )}
          <div className="flex justify-center gap-4">
            <Button
              onClick={handleTemplateDownload}
              className="flex items-center gap-2"
            >
              <Download />
              Download Template
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!selectedFile || isPending}
              className="flex items-center gap-2"
            >
              <Upload />
              Upload File
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </>
}

export default ExcelImportModal