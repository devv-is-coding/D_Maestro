'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { ProtectedRoute } from '@/components/Auth/ProtectedRoute';
import { DashboardLayout } from '@/components/Layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  ArrowLeft, 
  Play, 
  Upload, 
  Download, 
  RefreshCw, 
  Volume2,
  Music,
  Clock,
  Hash
} from 'lucide-react';
import { musicSheetsAPI, practiceAPI } from '@/services/api';
import { toast } from 'sonner';
import Link from 'next/link';

export async function generateStaticParams() {
  // Return empty array for static export - pages will be generated on-demand
  return [];
}

interface MusicSheet {
  id: number;
  title: string;
  key: string;
  time_signature: string;
  tempo: number;
  instruments: string[];
  notes: any; // JSON structure of musical notes
  musicxml?: string;
  created_at: string;
}

interface PracticeFeedback {
  score: number;
  accuracy: number;
  timing: number;
  pitch: number;
  feedback: string;
  suggestions: string[];
}

export default function MusicSheetViewPage() {
  const params = useParams();
  const sheetId = params.id as string;
  
  const [sheet, setSheet] = useState<MusicSheet | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [practiceDialogOpen, setPracticeDialogOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [practiceFeedback, setPracticeFeedback] = useState<PracticeFeedback | null>(null);

  useEffect(() => {
    if (sheetId) {
      fetchMusicSheet();
    }
  }, [sheetId]);

  const fetchMusicSheet = async () => {
    try {
      const response = await musicSheetsAPI.getById(sheetId);
      setSheet(response.data);
    } catch (error) {
      toast.error('Failed to load music sheet');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePracticeUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.append('music_sheet_id', sheetId);
    
    if (!formData.get('file')) {
      toast.error('Please select an audio file');
      return;
    }

    setIsUploading(true);
    try {
      const response = await practiceAPI.upload(formData);
      setPracticeFeedback(response.data);
      toast.success('Practice session analyzed!');
      setPracticeDialogOpen(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Practice upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
        <DashboardLayout title="Loading..." subtitle="Please wait">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3" />
            <div className="h-64 bg-gray-200 rounded" />
            <div className="h-32 bg-gray-200 rounded" />
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  if (!sheet) {
    return (
      <ProtectedRoute>
        <DashboardLayout title="Sheet Not Found" subtitle="The requested music sheet could not be found">
          <Card>
            <CardContent className="text-center py-12">
              <Music className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-muted-foreground mb-2">
                Music Sheet Not Found
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                The music sheet you're looking for doesn't exist or has been removed.
              </p>
              <Button asChild>
                <Link href="/music-sheets">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Music Sheets
                </Link>
              </Button>
            </CardContent>
          </Card>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <DashboardLayout title={sheet.title} subtitle="Music Sheet Viewer">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <Button variant="outline" asChild>
              <Link href="/music-sheets">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Sheets
              </Link>
            </Button>
            
            <div className="flex space-x-2">
              <Dialog open={practiceDialogOpen} onOpenChange={setPracticeDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Upload className="h-4 w-4 mr-2" />
                    Practice Session
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Upload Practice Recording</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handlePracticeUpload} className="space-y-4">
                    <div>
                      <Label htmlFor="practice-file">Audio Recording</Label>
                      <Input
                        id="practice-file"
                        name="file"
                        type="file"
                        accept="audio/*"
                        required
                        disabled={isUploading}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Upload your practice recording to get AI-powered feedback
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="notes">Practice Notes (Optional)</Label>
                      <Textarea
                        id="notes"
                        name="notes"
                        placeholder="Any notes about this practice session..."
                        disabled={isUploading}
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setPracticeDialogOpen(false)}
                        disabled={isUploading}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={isUploading}>
                        {isUploading ? 'Analyzing...' : 'Upload & Analyze'}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
              
              <Button variant="outline" asChild>
                <Link href={`/transpose?sheet=${sheet.id}`}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Transpose
                </Link>
              </Button>
              
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          </div>

          {/* Sheet Information */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <Hash className="h-5 w-5 text-muted-foreground mr-2" />
                  <div>
                    <p className="text-sm text-muted-foreground">Key</p>
                    <p className="font-semibold">{sheet.key}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-muted-foreground mr-2" />
                  <div>
                    <p className="text-sm text-muted-foreground">Tempo</p>
                    <p className="font-semibold">{sheet.tempo} BPM</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <Volume2 className="h-5 w-5 text-muted-foreground mr-2" />
                  <div>
                    <p className="text-sm text-muted-foreground">Time Signature</p>
                    <p className="font-semibold">{sheet.time_signature}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <Music className="h-5 w-5 text-muted-foreground mr-2" />
                  <div>
                    <p className="text-sm text-muted-foreground">Instruments</p>
                    <p className="font-semibold">{sheet.instruments.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Instruments */}
          {sheet.instruments && sheet.instruments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Instruments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {sheet.instruments.map((instrument, index) => (
                    <Badge key={index} variant="secondary">
                      {instrument}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Music Sheet Viewer */}
          <Card>
            <CardHeader>
              <CardTitle>Sheet Music</CardTitle>
              <CardDescription>
                Interactive music sheet viewer - {sheet.title}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 rounded-lg p-8 min-h-96 flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <Music className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">Music Sheet Preview</h3>
                  <p className="text-sm">
                    Interactive sheet music viewer would be rendered here.
                    This could integrate with libraries like VexFlow or OpenSheetMusicDisplay.
                  </p>
                  <div className="mt-4">
                    <Button variant="outline" className="mr-2">
                      <Play className="h-4 w-4 mr-2" />
                      Play Preview
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Practice Feedback */}
          {practiceFeedback && (
            <Card>
              <CardHeader>
                <CardTitle>Latest Practice Feedback</CardTitle>
                <CardDescription>AI-powered analysis of your practice session</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">{practiceFeedback.score}%</p>
                    <p className="text-sm text-muted-foreground">Overall Score</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">{practiceFeedback.accuracy}%</p>
                    <p className="text-sm text-muted-foreground">Accuracy</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">{practiceFeedback.timing}%</p>
                    <p className="text-sm text-muted-foreground">Timing</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-purple-600">{practiceFeedback.pitch}%</p>
                    <p className="text-sm text-muted-foreground">Pitch</p>
                  </div>
                </div>
                
                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-2">Feedback</h4>
                  <p className="text-muted-foreground">{practiceFeedback.feedback}</p>
                </div>
                
                {practiceFeedback.suggestions && practiceFeedback.suggestions.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Suggestions for Improvement</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      {practiceFeedback.suggestions.map((suggestion, index) => (
                        <li key={index}>{suggestion}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}