'use client';

import React, { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/Auth/ProtectedRoute';
import { DashboardLayout } from '@/components/Layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileMusic, Eye, Download, RefreshCw } from 'lucide-react';
import { musicSheetsAPI } from '@/services/api';
import { toast } from 'sonner';
import Link from 'next/link';

interface MusicSheet {
  id: number;
  title: string;
  filename: string;
  audio_file_id: number;
  audio_file_name?: string;
  key: string;
  time_signature: string;
  tempo: number;
  instruments: string[];
  status: 'processed' | 'processing' | 'failed';
  created_at: string;
}

export default function MusicSheetsPage() {
  const [musicSheets, setMusicSheets] = useState<MusicSheet[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchMusicSheets();
  }, []);

  const fetchMusicSheets = async () => {
    try {
      const response = await musicSheetsAPI.getAll();
      setMusicSheets(response.data);
    } catch (error) {
      toast.error('Failed to load music sheets');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap = {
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

  return (
    <ProtectedRoute>
      <DashboardLayout title="Music Sheets" subtitle="View and manage your generated music sheets">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <p className="text-muted-foreground">
                {musicSheets.length} music sheet{musicSheets.length !== 1 ? 's' : ''} generated
              </p>
            </div>
            <Button asChild>
              <Link href="/audio-files">
                <FileMusic className="h-4 w-4 mr-2" />
                Generate New Sheet
              </Link>
            </Button>
          </div>

          {/* Music Sheets Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 rounded" />
                      <div className="h-3 bg-gray-200 rounded w-2/3" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : musicSheets.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <FileMusic className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium text-muted-foreground mb-2">
                  No music sheets generated yet
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Upload audio files to automatically generate music sheets.
                </p>
                <Button asChild>
                  <Link href="/audio-files">
                    <FileMusic className="h-4 w-4 mr-2" />
                    Upload Audio File
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {musicSheets.map((sheet) => (
                <Card key={sheet.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg truncate">{sheet.title}</CardTitle>
                        <CardDescription className="truncate">
                          {sheet.audio_file_name || `Audio File #${sheet.audio_file_id}`}
                        </CardDescription>
                      </div>
                      {getStatusBadge(sheet.status)}
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Key</p>
                        <p className="font-medium">{sheet.key}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Tempo</p>
                        <p className="font-medium">{sheet.tempo} BPM</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Time Signature</p>
                        <p className="font-medium">{sheet.time_signature}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Created</p>
                        <p className="font-medium">
                          {new Date(sheet.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {sheet.instruments && sheet.instruments.length > 0 && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Instruments</p>
                        <div className="flex flex-wrap gap-1">
                          {sheet.instruments.map((instrument, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {instrument}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex space-x-2 pt-2">
                      <Button size="sm" className="flex-1" asChild>
                        <Link href={`/music-sheets/${sheet.id}`}>
                          <Eye className="h-4 w-4 mr-2" />
                          View
                        </Link>
                      </Button>
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/transpose?sheet=${sheet.id}`}>
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Transpose
                        </Link>
                      </Button>
                      <Button size="sm" variant="outline">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}