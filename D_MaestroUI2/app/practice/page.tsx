'use client';

import React, { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/Auth/ProtectedRoute';
import { DashboardLayout } from '@/components/Layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { PlayCircle, Upload, TrendingUp, Target, Clock, Award } from 'lucide-react';
import { musicSheetsAPI, practiceAPI } from '@/services/api';
import { toast } from 'sonner';

interface PracticeSession {
  id: number;
  music_sheet_id: number;
  music_sheet_title: string;
  score: number;
  accuracy: number;
  timing: number;
  pitch: number;
  feedback: string;
  created_at: string;
}

export default function PracticePage() {
  const [musicSheets, setMusicSheets] = useState<any[]>([]);
  const [selectedSheetId, setSelectedSheetId] = useState<string>('');
  const [practiceDialogOpen, setPracticeDialogOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [recentSessions, setRecentSessions] = useState<PracticeSession[]>([]);
  const [stats, setStats] = useState({
    totalSessions: 0,
    averageScore: 0,
    bestScore: 0,
    improvementTrend: 0,
  });

  useEffect(() => {
    fetchMusicSheets();
    fetchPracticeStats();
  }, []);

  const fetchMusicSheets = async () => {
    try {
      const response = await musicSheetsAPI.getAll();
      setMusicSheets(response.data);
      if (response.data.length > 0) {
        setSelectedSheetId(response.data[0].id.toString());
      }
    } catch (error) {
      toast.error('Failed to load music sheets');
    }
  };

  const fetchPracticeStats = () => {
    // Mock data - replace with actual API call
    setStats({
      totalSessions: 24,
      averageScore: 78,
      bestScore: 92,
      improvementTrend: 12,
    });

    setRecentSessions([
      {
        id: 1,
        music_sheet_id: 1,
        music_sheet_title: 'Twinkle Twinkle Little Star',
        score: 85,
        accuracy: 90,
        timing: 82,
        pitch: 88,
        feedback: 'Great improvement on timing!',
        created_at: '2024-01-15T10:30:00Z',
      },
      {
        id: 2,
        music_sheet_id: 2,
        music_sheet_title: 'Mary Had a Little Lamb',
        score: 78,
        accuracy: 75,
        timing: 80,
        pitch: 82,
        feedback: 'Work on pitch accuracy in the second measure.',
        created_at: '2024-01-14T14:15:00Z',
      },
    ]);
  };

  const handlePracticeUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.append('music_sheet_id', selectedSheetId);
    
    if (!formData.get('file')) {
      toast.error('Please select an audio file');
      return;
    }

    setIsUploading(true);
    try {
      const response = await practiceAPI.upload(formData);
      toast.success('Practice session uploaded and analyzed!');
      setPracticeDialogOpen(false);
      fetchPracticeStats(); // Refresh stats
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Practice upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <ProtectedRoute>
      <DashboardLayout title="Practice Sessions" subtitle="Upload recordings and get AI-powered feedback">
        <div className="space-y-6">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <PlayCircle className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Total Sessions</p>
                    <p className="text-2xl font-bold">{stats.totalSessions}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <Target className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Average Score</p>
                    <p className="text-2xl font-bold">{stats.averageScore}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-purple-100 p-2 rounded-lg">
                    <Award className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Best Score</p>
                    <p className="text-2xl font-bold">{stats.bestScore}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-orange-100 p-2 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-orange-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">Improvement</p>
                    <p className="text-2xl font-bold">+{stats.improvementTrend}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Upload Practice Session */}
          <Card>
            <CardHeader>
              <CardTitle>New Practice Session</CardTitle>
              <CardDescription>
                Upload a recording of your practice to get detailed feedback and scoring
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Label htmlFor="sheet-select">Select Music Sheet</Label>
                  <select
                    id="sheet-select"
                    className="w-full mt-1 px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                    value={selectedSheetId}
                    onChange={(e) => setSelectedSheetId(e.target.value)}
                  >
                    {musicSheets.map((sheet) => (
                      <option key={sheet.id} value={sheet.id}>
                        {sheet.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:self-end">
                  <Dialog open={practiceDialogOpen} onOpenChange={setPracticeDialogOpen}>
                    <DialogTrigger asChild>
                      <Button disabled={!selectedSheetId}>
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Practice Recording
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
                            Supported formats: MP3, WAV, FLAC, M4A
                          </p>
                        </div>
                        <div>
                          <Label htmlFor="notes">Practice Notes (Optional)</Label>
                          <Textarea
                            id="notes"
                            name="notes"
                            placeholder="Any specific areas you focused on or challenges you faced..."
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
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Practice Sessions */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Practice Sessions</CardTitle>
              <CardDescription>Your latest practice recordings and feedback</CardDescription>
            </CardHeader>
            <CardContent>
              {recentSessions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <PlayCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No practice sessions recorded yet</p>
                  <p className="text-sm">Upload your first practice recording to get started!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentSessions.map((session) => (
                    <div key={session.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-medium">{session.music_sheet_title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {new Date(session.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary">{session.score}%</p>
                          <p className="text-xs text-muted-foreground">Overall Score</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 mb-3">
                        <div>
                          <p className="text-sm text-muted-foreground">Accuracy</p>
                          <Progress value={session.accuracy} className="h-2 mt-1" />
                          <p className="text-xs text-right mt-1">{session.accuracy}%</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Timing</p>
                          <Progress value={session.timing} className="h-2 mt-1" />
                          <p className="text-xs text-right mt-1">{session.timing}%</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Pitch</p>
                          <Progress value={session.pitch} className="h-2 mt-1" />
                          <p className="text-xs text-right mt-1">{session.pitch}%</p>
                        </div>
                      </div>
                      
                      <div className="bg-muted rounded p-3">
                        <p className="text-sm"><strong>Feedback:</strong> {session.feedback}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}