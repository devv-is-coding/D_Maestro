'use client';

import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { practiceService } from '@/services/practiceService';
import { toast } from 'sonner';
import { Upload, Mic, CheckCircle, X } from 'lucide-react';

interface PracticeUploadProps {
  musicSheetId: number;
  onUploadComplete: () => void;
}

export default function PracticeUpload({ musicSheetId, onUploadComplete }: PracticeUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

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
      formData.append('practice_audio', file);
      formData.append('music_sheet_id', musicSheetId.toString());
      
      const response = await practiceService.submitPractice(formData);
      toast.success('Practice uploaded and analyzed successfully!');
      setFile(null);
      onUploadComplete();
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
    <Card className="border-0 shadow-md bg-white">
      <CardHeader className="px-4 sm:px-6">
        <CardTitle className="flex items-center space-x-2">
          <Mic className="h-5 w-5 text-blue-600" />
          <span>Practice Session Upload</span>
        </CardTitle>
        <CardDescription>Upload your practice recording to get AI-powered feedback</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 px-4 sm:px-6">
        {/* Upload Area */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`
            border-2 border-dashed rounded-lg p-4 sm:p-6 text-center transition-all duration-200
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
                <CheckCircle className="h-8 w-8 sm:h-10 sm:w-10 text-green-500" />
              </div>
              <div className="space-y-2">
                <p className="font-medium text-gray-900 break-all text-sm sm:text-base">{file.name}</p>
                <p className="text-sm text-gray-500">{formatFileSize(file.size)}</p>
                <p className="text-sm text-green-600">Ready for analysis</p>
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
                <Mic className="h-8 w-8 sm:h-10 sm:w-10 text-gray-400" />
              </div>
              <div className="space-y-2">
                <p className="font-medium text-gray-900 text-sm sm:text-base">
                  Upload your practice recording
                </p>
                <p className="text-sm text-gray-500">
                  Drag and drop or click to browse
                </p>
                <p className="text-xs text-gray-400">
                  Supports MP3, WAV, M4A formats
                </p>
              </div>
              <div>
                <Label htmlFor="practice-upload" className="cursor-pointer">
                  <Button variant="outline" className="border-gray-300 hover:bg-gray-50 w-full sm:w-auto" asChild>
                    <span>
                      <Upload className="h-4 w-4 mr-2" />
                      Choose File
                    </span>
                  </Button>
                </Label>
                <Input
                  id="practice-upload"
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
                  Analyzing...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload & Analyze
                </>
              )}
            </Button>
          </div>
        )}

        {/* Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-2">AI Practice Analysis</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Automatic pitch accuracy scoring</li>
            <li>• Rhythm and timing analysis</li>
            <li>• Personalized feedback and suggestions</li>
            <li>• Progress tracking over time</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}