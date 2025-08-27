'use client';

import { useState, useCallback } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { audioFileService } from '@/services/audioFileService';
import { toast } from 'sonner';
import { Upload, FileAudio, X, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AudioUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const router = useRouter();

  const handleFileSelect = (selectedFile: File) => {
    if (selectedFile.type.startsWith('audio/')) {
      setFile(selectedFile);
    } else {
      toast.error('Please select a valid audio file');
    }
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  }, []);

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('audio_file', file);
      
      const response = await audioFileService.uploadAudio(formData);
      toast.success('Audio file uploaded successfully!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Upload Audio File</h1>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">Upload your audio file to generate music sheets and enable practice sessions</p>
        </div>

        {/* Upload Card */}
        <Card className="border-0 shadow-lg bg-white">
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="flex items-center space-x-2">
              <Upload className="h-5 w-5 text-blue-600" />
              <span>Audio File Upload</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 px-4 sm:px-6">
            {/* Drag and Drop Area */}
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`
                border-2 border-dashed rounded-lg p-6 sm:p-8 text-center transition-all duration-200
                ${dragActive 
                  ? 'border-blue-500 bg-blue-50' 
                  : file 
                    ? 'border-green-500 bg-green-50' 
                    : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                }
              `}
            >
              {file ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-center">
                    <CheckCircle className="h-10 w-10 sm:h-12 sm:w-12 text-green-500" />
                  </div>
                  <div className="space-y-2">
                    <p className="font-medium text-gray-900 break-all">{file.name}</p>
                    <p className="text-sm text-gray-500">{formatFileSize(file.size)}</p>
                    <p className="text-sm text-green-600">File ready for upload</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setFile(null)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Remove file
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-center">
                    <FileAudio className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-base sm:text-lg font-medium text-gray-900">
                      Drag and drop your audio file here
                    </p>
                    <p className="text-sm text-gray-500">
                      or click to browse files
                    </p>
                    <p className="text-xs text-gray-400">
                      Supports MP3, WAV, M4A, and other common audio formats
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="file-upload" className="cursor-pointer">
                      <Button variant="outline" className="border-gray-300 hover:bg-gray-50 w-full sm:w-auto" asChild>
                        <span>
                          <Upload className="h-4 w-4 mr-2" />
                          Browse Files
                        </span>
                      </Button>
                    </Label>
                    <Input
                      id="file-upload"
                      type="file"
                      accept="audio/*"
                      onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                      className="hidden"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Upload Button */}
            {file && (
              <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3">
                <Button variant="outline" onClick={() => setFile(null)} disabled={uploading} className="w-full sm:w-auto">
                  Cancel
                </Button>
                <Button 
                  onClick={handleUpload} 
                  disabled={uploading}
                  className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto"
                >
                  {uploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Upload & Process
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="border border-blue-200 bg-blue-50">
          <CardContent className="p-4 sm:p-6">
            <h3 className="font-medium text-blue-900 mb-3">What happens after upload?</h3>
            <ul className="space-y-2 text-sm text-blue-800">
              <li className="flex items-start">
                <span className="block w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                Your audio file will be processed using advanced AI technology
              </li>
              <li className="flex items-start">
                <span className="block w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                A music sheet will be automatically generated from the audio
              </li>
              <li className="flex items-start">
                <span className="block w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                You can then practice with the sheet and receive feedback
              </li>
              <li className="flex items-start">
                <span className="block w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                Generate transposed versions for different instruments
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}