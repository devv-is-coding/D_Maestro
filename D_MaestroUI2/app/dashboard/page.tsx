'use client';

import React, { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/Auth/ProtectedRoute';
import { DashboardLayout } from '@/components/Layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Music, FileMusic, PlayCircle, TrendingUp, Upload, Plus } from 'lucide-react';
import { audioFilesAPI, musicSheetsAPI } from '@/services/api';
import { toast } from 'sonner';
import Link from 'next/link';

interface DashboardStats {
  audioFiles: number;
  musicSheets: number;
  practicesCompleted: number;
  averageScore: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    audioFiles: 0,
    musicSheets: 0,
    practicesCompleted: 0,
    averageScore: 0,
  });
  const [recentFiles, setRecentFiles] = useState<any[]>([]);
  const [recentSheets, setRecentSheets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [audioResponse, sheetsResponse] = await Promise.all([
        audioFilesAPI.getAll(),
        musicSheetsAPI.getAll(),
      ]);

      setStats({
        audioFiles: audioResponse.data.length,
        musicSheets: sheetsResponse.data.length,
        practicesCompleted: 12, // This would come from practice API
        averageScore: 85, // This would come from practice scores
      });

      setRecentFiles(audioResponse.data.slice(0, 3));
      setRecentSheets(sheetsResponse.data.slice(0, 3));
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Audio Files',
      value: stats.audioFiles,
      icon: Music,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Music Sheets',
      value: stats.musicSheets,
      icon: FileMusic,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Practice Sessions',
      value: stats.practicesCompleted,
      icon: PlayCircle,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'Average Score',
      value: `${stats.averageScore}%`,
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
  ];

  if (isLoading) {
    return (
      <ProtectedRoute>
        <DashboardLayout title="Dashboard" subtitle="Welcome back to D Maestro">
          <div className="animate-pulse space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-lg" />
              ))}
            </div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <DashboardLayout title="Dashboard" subtitle="Welcome back to D Maestro">
        <div className="space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.title}>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <div className={`${stat.bgColor} p-2 rounded-lg`}>
                        <Icon className={`h-6 w-6 ${stat.color}`} />
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-muted-foreground">
                          {stat.title}
                        </p>
                        <p className="text-2xl font-bold">{stat.value}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Recent Audio Files */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Recent Audio Files</CardTitle>
                  <CardDescription>Latest uploaded audio files</CardDescription>
                </div>
                <Button size="sm" asChild>
                  <Link href="/audio-files">
                    <Plus className="h-4 w-4 mr-2" />
                    Upload
                  </Link>
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentFiles.length > 0 ? (
                    recentFiles.map((file) => (
                      <div key={file.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center">
                          <Music className="h-4 w-4 text-muted-foreground mr-3" />
                          <div>
                            <p className="text-sm font-medium">{file.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(file.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Badge className="status-badge status-processed">Processed</Badge>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-muted-foreground">
                      <Music className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No audio files uploaded yet</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recent Music Sheets */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Recent Music Sheets</CardTitle>
                  <CardDescription>Latest processed music sheets</CardDescription>
                </div>
                <Button size="sm" variant="outline" asChild>
                  <Link href="/music-sheets">View All</Link>
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentSheets.length > 0 ? (
                    recentSheets.map((sheet) => (
                      <div key={sheet.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center">
                          <FileMusic className="h-4 w-4 text-muted-foreground mr-3" />
                          <div>
                            <p className="text-sm font-medium">{sheet.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(sheet.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Badge className="status-badge status-processed">Ready</Badge>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-muted-foreground">
                      <FileMusic className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No music sheets available yet</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Practice Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Practice Progress</CardTitle>
              <CardDescription>Your learning journey this month</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Monthly Goal</span>
                    <span>{stats.practicesCompleted}/20 sessions</span>
                  </div>
                  <Progress value={(stats.practicesCompleted / 20) * 100} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Average Score</span>
                    <span>{stats.averageScore}%</span>
                  </div>
                  <Progress value={stats.averageScore} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Button className="h-20 flex-col" asChild>
              <Link href="/audio-files">
                <Upload className="h-6 w-6 mb-2" />
                Upload Audio
              </Link>
            </Button>
            <Button variant="outline" className="h-20 flex-col" asChild>
              <Link href="/practice">
                <PlayCircle className="h-6 w-6 mb-2" />
                Start Practice
              </Link>
            </Button>
            <Button variant="outline" className="h-20 flex-col" asChild>
              <Link href="/transpose">
                <FileMusic className="h-6 w-6 mb-2" />
                Transpose Sheet
              </Link>
            </Button>
            <Button variant="outline" className="h-20 flex-col" asChild>
              <Link href="/music-sheets">
                <Music className="h-6 w-6 mb-2" />
                View Sheets
              </Link>
            </Button>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}