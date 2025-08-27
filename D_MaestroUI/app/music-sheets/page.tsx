'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { musicSheetService } from '@/services/musicSheetService';
import { toast } from 'sonner';
import { Music, Search, Eye, Calendar, Filter, SortAsc } from 'lucide-react';
import Link from 'next/link';

interface MusicSheet {
  id: number;
  title: string;
  status: string;
  created_at: string;
  audio_file_id: number;
}

export default function MusicSheetsPage() {
  const [sheets, setSheets] = useState<MusicSheet[]>([]);
  const [filteredSheets, setFilteredSheets] = useState<MusicSheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    loadMusicSheets();
  }, []);

  useEffect(() => {
    filterSheets();
  }, [sheets, searchTerm, statusFilter]);

  const loadMusicSheets = async () => {
    try {
      const response = await musicSheetService.getMusicSheets();
      setSheets(response.data);
    } catch (error) {
      toast.error('Failed to load music sheets');
    } finally {
      setLoading(false);
    }
  };

  const filterSheets = () => {
    let filtered = [...sheets];

    if (searchTerm) {
      filtered = filtered.filter(sheet =>
        sheet.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(sheet => sheet.status.toLowerCase() === statusFilter);
    }

    setFilteredSheets(filtered);
  };

 const getStatusColor = (status?: string) => {
  const s = status?.toLowerCase() ?? ''; // fallback to empty string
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
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading music sheets...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Music Sheets</h1>
            <p className="text-gray-600 mt-1">View and manage your generated music sheets</p>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-sm text-gray-500">{filteredSheets.length} sheets</span>
          </div>
        </div>

        {/* Filters */}
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search music sheets..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-gray-200 focus:border-blue-500 focus:ring-blue-500 text-base"
                  />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-gray-500" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-auto"
                  >
                    <option value="all">All Status</option>
                    <option value="completed">Completed</option>
                    <option value="processing">Processing</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Music Sheets Grid */}
        {filteredSheets.length === 0 ? (
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-8 sm:p-12 text-center">
              <Music className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {sheets.length === 0 ? 'No music sheets generated yet' : 'No sheets match your search'}
              </h3>
              <p className="text-gray-500 mb-6">
                {sheets.length === 0 
                  ? 'Upload audio files to automatically generate music sheets'
                  : 'Try adjusting your search terms or filters'
                }
              </p>
              {sheets.length === 0 && (
                <Link href="/audio-upload">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto">
                    Upload Audio File
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredSheets.map((sheet) => (
              <Card key={sheet.id} className="border-0 shadow-md bg-white hover:shadow-lg transition-all duration-200 group">
                <CardHeader className="pb-3 px-4 sm:px-6">
                  <div className="flex items-start justify-between">
                    <Music className="h-8 w-8 text-blue-600 bg-blue-100 p-2 rounded-lg" />
                    <Badge className={getStatusColor(sheet.status)}>{sheet.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 px-4 sm:px-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 text-sm sm:text-base">{sheet.title}</h3>
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(sheet.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2">
                    <div className="text-xs text-gray-400">
                      ID: #{sheet.id}
                    </div>
                    <Link href={`/music-sheets/${sheet.id}`}>
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-xs">
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}