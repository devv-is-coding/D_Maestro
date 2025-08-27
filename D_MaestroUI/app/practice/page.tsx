'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { practiceService } from '@/services/practiceService';
import { toast } from 'sonner';
import { Play, Search, Calendar, Target, TrendingUp, Award } from 'lucide-react';
import Link from 'next/link';

interface Practice {
  id: number;
  music_sheet_id: number;
  music_sheet_title: string;
  score: number;
  feedback: string;
  created_at: string;
  audio_file_path: string;
}

export default function PracticePage() {
  const [practices, setPractices] = useState<Practice[]>([]);
  const [filteredPractices, setFilteredPractices] = useState<Practice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadPractices();
  }, []);

  useEffect(() => {
    filterPractices();
  }, [practices, searchTerm]);

  const loadPractices = async () => {
    try {
      const response = await practiceService.getPractices();
      setPractices(response.data);
    } catch (error) {
      toast.error('Failed to load practice sessions');
    } finally {
      setLoading(false);
    }
  };

  const filterPractices = () => {
    let filtered = [...practices];

    if (searchTerm) {
      filtered = filtered.filter(practice =>
        practice.music_sheet_title?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredPractices(filtered);
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 90) return 'bg-green-100 text-green-800 border-green-200';
    if (score >= 70) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  const calculateStats = () => {
    if (practices.length === 0) return { average: 0, best: 0, total: 0 };
    
    const scores = practices.map(p => p.score);
    const average = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const best = Math.max(...scores);
    
    return { average, best, total: practices.length };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading practice sessions...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-teal-600 rounded-xl p-8 text-white">
          <div className="flex items-center space-x-4">
            <Play className="h-12 w-12" />
            <div>
              <h1 className="text-3xl font-bold">Practice Sessions</h1>
              <p className="text-blue-100 mt-1">Track your progress and improve your skills</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-0 shadow-md bg-white">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="bg-blue-100 p-3 rounded-full">
                  <Target className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                  <p className="text-gray-600">Total Sessions</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md bg-white">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="bg-yellow-100 p-3 rounded-full">
                  <TrendingUp className="h-6 w-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.average}%</p>
                  <p className="text-gray-600">Average Score</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md bg-white">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="bg-green-100 p-3 rounded-full">
                  <Award className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.best}%</p>
                  <p className="text-gray-600">Best Score</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search practice sessions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </CardContent>
        </Card>

        {/* Practice Sessions */}
        <Card className="border-0 shadow-md bg-white">
          <CardHeader>
            <CardTitle>Practice History</CardTitle>
            <CardDescription>Review your past practice sessions and feedback</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredPractices.length === 0 ? (
              <div className="text-center py-12">
                <Target className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {practices.length === 0 ? 'No practice sessions yet' : 'No sessions match your search'}
                </h3>
                <p className="text-gray-500 mb-6">
                  {practices.length === 0 
                    ? 'Start practicing with your music sheets to track your progress'
                    : 'Try adjusting your search terms'
                  }
                </p>
                {practices.length === 0 && (
                  <Link href="/music-sheets">
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                      View Music Sheets
                    </Button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredPractices.map((practice) => (
                  <div key={practice.id} className="border border-gray-100 rounded-lg p-6 hover:border-gray-200 transition-colors">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="bg-blue-100 p-3 rounded-full">
                          <Play className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {practice.music_sheet_title || `Practice Session #${practice.id}`}
                          </h3>
                          <div className="flex items-center space-x-3 mt-1 text-sm text-gray-500">
                            <div className="flex items-center">
                              <Calendar className="h-4 w-4 mr-1" />
                              {new Date(practice.created_at).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <Badge className={getScoreBadgeColor(practice.score)}>
                          {practice.score}% Score
                        </Badge>
                        {practice.music_sheet_id && (
                          <Link href={`/music-sheets/${practice.music_sheet_id}`}>
                            <Button variant="ghost" size="sm">
                              View Sheet
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">AI Feedback:</h4>
                      <p className="text-gray-700 text-sm leading-relaxed">{practice.feedback}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}