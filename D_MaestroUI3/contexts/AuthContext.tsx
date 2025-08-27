'use client';

import React, { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/Auth/ProtectedRoute';
import { DashboardLayout } from '@/components/Layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Music, Play, Download, Trash2 } from 'lucide-react';
import { audioFilesAPI } from '@/services/api';
import { toast } from 'sonner';
import useAuth from '@/contexts/AuthContext';

interface AudioFile {
  id: number;
  name: string;
  filename: string;
  size: number;
  status: 'uploaded' | 'processing' | 'processed' | 'failed';
  created_at: string;
  processed_at?: string;
}


export default function AudioFilesPage() {
  const { isLoading: authLoading } = useAuth();
  const [audioFiles, setAudioFiles] = useState<AudioFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);

  // Fetch audio files only after auth finishes loading
  useEffect(() => {
    if (!authLoading) {
      fetchAudioFiles();
    }
  }, [authLoading]);

  const fetchAudioFiles = async () => {
    setIsLoading(true);
    try {
      const response = await audioFilesAPI.getAll();
      const files: AudioFile[] = Array.isArray(response.data) ? response.data : [];
      setAudioFiles(files);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load audio files');
      setAudioFiles([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    if (!formData.get('file')) {
      toast.error('Please select a file to upload');
      return;
    }

    setIsUploading(true);
    try {
      await audioFilesAPI.upload(formData);
      toast.success('Audio file uploaded successfully!');
      setUploadDialogOpen(false);
      fetchAudioFiles();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap = {
      uploaded: 'status-uploaded',
      processing: 'status-processing',
      processed: 'status-processed',
      failed: 'status-failed',
    };

    return (
      <Badge className={`status-badge ${statusMap[status as keyof typeof statusMap]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (authLoading) return null; // wait for auth to load

  return (
    <ProtectedRoute>
      <DashboardLayout title="Audio Files" subtitle="Manage your uploaded audio files">
        <div className="space-y-6">
          {/* Header Actions */}
          <div className="flex justify-between items-center">
            <div>
              <p className="text-muted-foreground">
                {audioFiles.length} audio file{audioFiles.length !== 1 ? 's' : ''} total
              </p>
            </div>
            <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Audio
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Upload Audio File</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleFileUpload} className="space-y-4">
                  <div>
                    <Label htmlFor="file">Audio File</Label>
                    <Input
                      id="file"
                      name="file"
                      type="file"
                      accept="audio/*"
                      required
                      disabled={isUploading}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Supported formats: MP3, WAV, FLAC, M4A
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="name">Display Name (Optional)</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="Enter a custom name for this file"
                      disabled={isUploading}
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setUploadDialogOpen(false)}
                      disabled={isUploading}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isUploading}>
                      {isUploading ? 'Uploading...' : 'Upload'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Audio Files Table */}
          <Card>
            <CardHeader>
              <CardTitle>Your Audio Files</CardTitle>
              <CardDescription>
                Upload audio files to generate music sheets and practice exercises
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-2">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />
                  ))}
                </div>
              ) : audioFiles.length === 0 ? (
                <div className="text-center py-12">
                  <Music className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium text-muted-foreground mb-2">
                    No audio files uploaded yet
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Upload your first audio file to get started with music sheet generation.
                  </p>
                  <Button onClick={() => setUploadDialogOpen(true)}>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Your First File
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Size</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Uploaded</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {audioFiles.map((file) => (
                        <TableRow key={file.id}>
                          <TableCell>
                            <div className="flex items-center">
                              <Music className="h-4 w-4 text-muted-foreground mr-2" />
                              <div>
                                <p className="font-medium">{file.name || file.filename}</p>
                                {file.name && (
                                  <p className="text-xs text-muted-foreground">{file.filename}</p>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{formatFileSize(file.size)}</TableCell>
                          <TableCell>{getStatusBadge(file.status)}</TableCell>
                          <TableCell>
                            {new Date(file.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button size="sm" variant="outline">
                                <Play className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="outline">
                                <Download className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="outline">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}
