'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { transpositionService } from '@/services/transpositionService';
import { toast } from 'sonner';
import { Repeat, Search, Calendar, Music, Download, Trash2 } from 'lucide-react';

interface Transposition {
  id: number;
  music_sheet_id: number;
  music_sheet_title: string;
  instrument: string;
  key: string;
  octave_shift: number;
  status: string;
  created_at: string;
}

const instrumentLabels: Record<string, string> = {
  piano: 'Piano',
  violin: 'Violin',
  guitar: 'Guitar',
  flute: 'Flute',
  trumpet: 'Trumpet',
  clarinet: 'Clarinet',
  saxophone: 'Saxophone',
  cello: 'Cello',
  viola: 'Viola',
  drums: 'Drums',
};

export default function TranspositionsPage() {
  const [transpositions, setTranspositions] = useState<Transposition[]>([]);
  const [filteredTranspositions, setFilteredTranspositions] = useState<Transposition[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadTranspositions();
  }, []);

  useEffect(() => {
    filterTranspositions();
  }, [transpositions, searchTerm]);

  const loadTranspositions = async () => {
    try {
      const response = await transpositionService.getTranspositions();
      setTranspositions(response.data);
    } catch (error) {
      toast.error('Failed to load transpositions');
    } finally {
      setLoading(false);
    }
  };

  const filterTranspositions = () => {
    let filtered = [...transpositions];

    if (searchTerm) {
      filtered = filtered.filter(transposition =>
        transposition.music_sheet_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transposition.instrument.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredTranspositions(filtered);
  };

  const handleDelete = async (id: number) => {
    try {
      await transpositionService.deleteTransposition(id);
      toast.success('Transposition deleted');
      loadTranspositions();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete transposition');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'processing':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getInstrumentStats = () => {
    const stats: Record<string, number> = {};
    transpositions.forEach(t => {
      stats[t.instrument] = (stats[t.instrument] || 0) + 1;
    });
    return stats;
  };

  const instrumentStats = getInstrumentStats();

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading transpositions...</p>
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
            <Repeat className="h-12 w-12" />
            <div>
              <h1 className="text-3xl font-bold">Transpositions</h1>
              <p className="text-blue-100 mt-1">Instrument-specific music sheet adaptations</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-0 shadow-md bg-white">
            <CardContent className="p-6 text-center">
              <p className="text-2xl font-bold text-gray-900">{transpositions.length}</p>
              <p className="text-sm text-gray-600">Total</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-white">
            <CardContent className="p-6 text-center">
              <p className="text-2xl font-bold text-green-600">
                {transpositions.filter(t => t.status === 'completed').length}
              </p>
              <p className="text-sm text-gray-600">Completed</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-white">
            <CardContent className="p-6 text-center">
              <p className="text-2xl font-bold text-yellow-600">
                {transpositions.filter(t => t.status === 'processing').length}
              </p>
              <p className="text-sm text-gray-600">Processing</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-white">
            <CardContent className="p-6 text-center">
              <p className="text-2xl font-bold text-blue-600">
                {Object.keys(instrumentStats).length}
              </p>
              <p className="text-sm text-gray-600">Instruments</p>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search transpositions by sheet title or instrument..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </CardContent>
        </Card>

        {/* Transpositions List */}
        <Card className="border-0 shadow-md bg-white">
          <CardHeader>
            <CardTitle>All Transpositions</CardTitle>
            <CardDescription>Manage your instrument-specific music sheets</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredTranspositions.length === 0 ? (
              <div className="text-center py-12">
                <Repeat className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {transpositions.length === 0 ? 'No transpositions created yet' : 'No transpositions match your search'}
                </h3>
                <p className="text-gray-500 mb-6">
                  {transpositions.length === 0 
                    ? 'Create transpositions from your music sheets for different instruments'
                    : 'Try adjusting your search terms'
                  }
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredTranspositions.map((transposition) => (
                  <div key={transposition.id} className="border border-gray-100 rounded-lg p-6 hover:border-gray-200 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="bg-blue-100 p-3 rounded-full">
                          <Music className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {transposition.music_sheet_title || `Sheet #${transposition.music_sheet_id}`}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {instrumentLabels[transposition.instrument] || transposition.instrument}
                          </p>
                          <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                            {transposition.key && (
                              <span className="bg-gray-100 px-2 py-1 rounded text-xs">
                                Key: {transposition.key}
                              </span>
                            )}
                            {transposition.octave_shift !== 0 && (
                              <span className="bg-gray-100 px-2 py-1 rounded text-xs">
                                Octave: {transposition.octave_shift > 0 ? '+' : ''}{transposition.octave_shift}
                              </span>
                            )}
                            <div className="flex items-center">
                              <Calendar className="h-3 w-3 mr-1" />
                              {new Date(transposition.created_at).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge className={getStatusColor(transposition.status)}>
                          {transposition.status}
                        </Badge>
                        {transposition.status === 'completed' && (
                          <Button variant="ghost" size="sm">
                            <Download className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(transposition.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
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