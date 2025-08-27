'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { audioFileService } from '@/services/audioFileService';
import { musicSheetService } from '@/services/musicSheetService';
import { toast } from 'sonner';
import { Music, FileAudio, Upload, Play, Eye, Calendar } from 'lucide-react';
import Link from 'next/link';

interface AudioFile {
  id: number;
  name: string;
  status?: string | null;
  created_at: string;
}

interface MusicSheet {
  id: number;
  title: string;
  status?: string | null;
  created_at: string;
  audio_file_id: number;
}

export default function DashboardPage() {
  const [audioFiles, setAudioFiles] = useState<AudioFile[]>([]);
  const [musicSheets, setMusicSheets] = useState<MusicSheet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [audioResponse, sheetsResponse] = await Promise.all([
        audioFileService.getAudioFiles(),
        musicSheetService.getMusicSheets()
      ]);
      setAudioFiles(audioResponse.data);
      setMusicSheets(sheetsResponse.data);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status?: string | null) => {
    const s = status?.toLowerCase() ?? '';
    switch (s) {
      case 'completed':
      case 'processed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'processing':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64 w-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Make container full width and centered */}
      <div className="max-w-[1200px] mx-auto space-y-6 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-teal-600 rounded-xl p-6 sm:p-8 text-white">
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Music className="h-10 w-10 sm:h-12 sm:w-12" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">Welcome to D Maestro</h1>
              <p className="text-blue-100 mt-1">Your music education dashboard</p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <Card className="border-0 shadow-md bg-white hover:shadow-lg transition-shadow">
            <CardContent className="p-4 sm:p-6 flex items-center space-x-4">
              <div className="bg-blue-100 p-3 rounded-full">
                <FileAudio className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">{audioFiles.length}</p>
                <p className="text-gray-600">Audio Files</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md bg-white hover:shadow-lg transition-shadow">
            <CardContent className="p-4 sm:p-6 flex items-center space-x-4">
              <div className="bg-teal-100 p-3 rounded-full">
                <Music className="h-6 w-6 text-teal-600" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">{musicSheets.length}</p>
                <p className="text-gray-600">Music Sheets</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md bg-white hover:shadow-lg transition-shadow">
            <CardContent className="p-4 sm:p-6 flex items-center space-x-4">
              <div className="bg-green-100 p-3 rounded-full">
                <Play className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-gray-900">
                  {audioFiles.filter(f => f.status === 'completed').length}
                </p>
                <p className="text-gray-600">Processed</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Audio Files */}
        <Card className="border-0 shadow-md bg-white">
          <CardHeader className="pb-4 px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
            <div>
              <CardTitle className="text-lg sm:text-xl text-gray-800">Recent Audio Files</CardTitle>
              <CardDescription>Your uploaded and processed audio files</CardDescription>
            </div>
            <Link href="/audio-upload">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto">
                <Upload className="h-4 w-4 mr-2" />
                Upload Audio
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="px-4 sm:px-6 space-y-3">
            {audioFiles.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileAudio className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No audio files uploaded yet</p>
                <p className="text-sm">Upload your first audio file to get started</p>
              </div>
            ) : (
              audioFiles.slice(0, 5).map(file => (
                <div key={file.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border border-gray-100 rounded-lg hover:border-gray-200 transition-colors space-y-3 sm:space-y-0">
                  <div className="flex items-center space-x-4 flex-1 min-w-0">
                    <FileAudio className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900 truncate">{file.name}</p>
                      <div className="flex items-center text-sm text-gray-500 mt-1">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(file.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge className={getStatusColor(file.status)}>{file.status}</Badge>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Recent Music Sheets */}
        <Card className="border-0 shadow-md bg-white">
          <CardHeader className="pb-4 px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
            <div>
              <CardTitle className="text-lg sm:text-xl text-gray-800">Music Sheets</CardTitle>
              <CardDescription>Generated music sheets from your audio files</CardDescription>
            </div>
            <Link href="/music-sheets">
              <Button variant="outline" className="border-gray-300 text-gray-700 hover:bg-gray-50 w-full sm:w-auto">
                <Music className="h-4 w-4 mr-2" />
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="px-4 sm:px-6 space-y-3">
            {musicSheets.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Music className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No music sheets generated yet</p>
                <p className="text-sm">Upload and process audio files to generate sheets</p>
              </div>
            ) : (
              musicSheets.slice(0, 5).map(sheet => (
                <div key={sheet.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border border-gray-100 rounded-lg hover:border-gray-200 transition-colors space-y-3 sm:space-y-0">
                  <div className="flex items-center space-x-4 flex-1 min-w-0">
                    <Music className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900 truncate">{sheet.title}</p>
                      <div className="flex items-center text-sm text-gray-500 mt-1">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(sheet.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge className={getStatusColor(sheet.status)}>{sheet.status}</Badge>
                    <Link href={`/music-sheets/${sheet.id}`}>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
