'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { ProtectedRoute } from '@/components/Auth/ProtectedRoute';
import { DashboardLayout } from '@/components/Layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, Download, Music, Hash, Volume2 } from 'lucide-react';
import { musicSheetsAPI, transpositionAPI } from '@/services/api';
import { toast } from 'sonner';

interface TransposedSheet {
  id: number;
  original_sheet_title: string;
  instrument: string;
  original_key: string;
  target_key: string;
  filename: string;
  created_at: string;
}

const instruments = [
  'Piano',
  'Violin',
  'Guitar',
  'Flute',
  'Trumpet',
  'Clarinet',
  'Saxophone',
  'Cello',
  'Viola',
  'Double Bass',
  'French Horn',
  'Trombone',
  'Oboe',
  'Bassoon',
  'Harp',
];

const keys = [
  'C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 
  'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'
];

export default function TransposePage() {
  const searchParams = useSearchParams();
  const preselectedSheetId = searchParams.get('sheet');

  const [musicSheets, setMusicSheets] = useState<any[]>([]);
  const [selectedSheetId, setSelectedSheetId] = useState<string>(preselectedSheetId || '');
  const [selectedInstrument, setSelectedInstrument] = useState<string>('');
  const [targetKey, setTargetKey] = useState<string>('');
  const [isTransposing, setIsTransposing] = useState(false);
  const [transposedSheets, setTransposedSheets] = useState<TransposedSheet[]>([]);

  useEffect(() => {
    fetchMusicSheets();
    fetchTransposedSheets();
  }, []);

  const fetchMusicSheets = async () => {
    try {
      const response = await musicSheetsAPI.getAll();
      setMusicSheets(response.data);
      
      if (!preselectedSheetId && response.data.length > 0) {
        setSelectedSheetId(response.data[0].id.toString());
      }
    } catch (error) {
      toast.error('Failed to load music sheets');
    }
  };

  const fetchTransposedSheets = () => {
    // Mock data - replace with actual API call
    setTransposedSheets([
      {
        id: 1,
        original_sheet_title: 'Twinkle Twinkle Little Star',
        instrument: 'Violin',
        original_key: 'C',
        target_key: 'D',
        filename: 'twinkle-violin-D.pdf',
        created_at: '2024-01-15T10:30:00Z',
      },
      {
        id: 2,
        original_sheet_title: 'Mary Had a Little Lamb',
        instrument: 'Guitar',
        original_key: 'G',
        target_key: 'E',
        filename: 'mary-guitar-E.pdf',
        created_at: '2024-01-14T14:15:00Z',
      },
    ]);
  };

  const handleTranspose = async () => {
    if (!selectedSheetId || !selectedInstrument) {
      toast.error('Please select a music sheet and instrument');
      return;
    }

    setIsTransposing(true);
    try {
      const data = {
        music_sheet_id: parseInt(selectedSheetId),
        instrument: selectedInstrument,
        target_key: targetKey || undefined,
      };

      const response = await transpositionAPI.transpose(data);
      toast.success('Music sheet transposed successfully!');
      fetchTransposedSheets(); // Refresh the list
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Transposition failed');
    } finally {
      setIsTransposing(false);
    }
  };

  const selectedSheet = musicSheets.find(sheet => sheet.id.toString() === selectedSheetId);

  return (
    <ProtectedRoute>
      <DashboardLayout title="Transpose Music" subtitle="Generate instrument-specific versions of your music sheets">
        <div className="space-y-6">
          {/* Transposition Form */}
          <Card>
            <CardHeader>
              <CardTitle>Create New Transposition</CardTitle>
              <CardDescription>
                Generate a new version of a music sheet optimized for a specific instrument
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Music Sheet Selection */}
              <div className="space-y-2">
                <Label htmlFor="sheet-select">Select Music Sheet</Label>
                <Select value={selectedSheetId} onValueChange={setSelectedSheetId}>
                  <SelectTrigger id="sheet-select">
                    <SelectValue placeholder="Choose a music sheet to transpose" />
                  </SelectTrigger>
                  <SelectContent>
                    {musicSheets.map((sheet) => (
                      <SelectItem key={sheet.id} value={sheet.id.toString()}>
                        {sheet.title} (Key: {sheet.key})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Selected Sheet Info */}
              {selectedSheet && (
                <div className="bg-muted rounded-lg p-4">
                  <h4 className="font-medium mb-2">{selectedSheet.title}</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center">
                      <Hash className="h-4 w-4 text-muted-foreground mr-2" />
                      <span>Key: {selectedSheet.key}</span>
                    </div>
                    <div className="flex items-center">
                      <Volume2 className="h-4 w-4 text-muted-foreground mr-2" />
                      <span>Tempo: {selectedSheet.tempo} BPM</span>
                    </div>
                    <div className="flex items-center">
                      <Music className="h-4 w-4 text-muted-foreground mr-2" />
                      <span>Time: {selectedSheet.time_signature}</span>
                    </div>
                    <div>
                      <span>Instruments: {selectedSheet.instruments.length}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Instrument Selection */}
              <div className="space-y-2">
                <Label htmlFor="instrument-select">Target Instrument</Label>
                <Select value={selectedInstrument} onValueChange={setSelectedInstrument}>
                  <SelectTrigger id="instrument-select">
                    <SelectValue placeholder="Choose the target instrument" />
                  </SelectTrigger>
                  <SelectContent>
                    {instruments.map((instrument) => (
                      <SelectItem key={instrument} value={instrument}>
                        {instrument}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Optional Target Key */}
              <div className="space-y-2">
                <Label htmlFor="key-select">Target Key (Optional)</Label>
                <Select value={targetKey} onValueChange={setTargetKey}>
                  <SelectTrigger id="key-select">
                    <SelectValue placeholder="Auto-select or choose a specific key" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Auto-select (Recommended)</SelectItem>
                    {keys.map((key) => (
                      <SelectItem key={key} value={key}>
                        {key}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Leave empty to let the AI choose the optimal key for the selected instrument
                </p>
              </div>

              <Button 
                onClick={handleTranspose} 
                disabled={isTransposing || !selectedSheetId || !selectedInstrument}
                className="w-full"
              >
                {isTransposing ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Transposing...
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Transpose Music Sheet
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Transposed Sheets History */}
          <Card>
            <CardHeader>
              <CardTitle>Transposed Music Sheets</CardTitle>
              <CardDescription>Your previously generated transpositions</CardDescription>
            </CardHeader>
            <CardContent>
              {transposedSheets.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <RefreshCw className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No transposed sheets yet</p>
                  <p className="text-sm">Create your first transposition above to get started!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {transposedSheets.map((sheet) => (
                    <Card key={sheet.id} className="hover:shadow-md transition-shadow">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg truncate">{sheet.original_sheet_title}</CardTitle>
                        <div className="flex items-center justify-between">
                          <Badge variant="secondary">{sheet.instrument}</Badge>
                          <span className="text-sm text-muted-foreground">
                            {sheet.original_key} → {sheet.target_key}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="text-sm text-muted-foreground">
                          Created: {new Date(sheet.created_at).toLocaleDateString()}
                        </div>
                        <div className="flex space-x-2">
                          <Button size="sm" className="flex-1">
                            <Music className="h-4 w-4 mr-2" />
                            View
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
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}