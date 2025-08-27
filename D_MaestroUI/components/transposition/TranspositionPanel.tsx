'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { transpositionService } from '@/services/transpositionService';
import { toast } from 'sonner';
import { Repeat, Download, Trash2, Music, Calendar } from 'lucide-react';

interface TranspositionPanelProps {
  musicSheetId: number;
}

interface Transposition {
  id: number;
  instrument: string;
  key: string;
  octave_shift: number;
  status: string;
  created_at: string;
}

const instruments = [
  { value: 'piano', label: 'Piano' },
  { value: 'violin', label: 'Violin' },
  { value: 'guitar', label: 'Guitar' },
  { value: 'flute', label: 'Flute' },
  { value: 'trumpet', label: 'Trumpet' },
  { value: 'clarinet', label: 'Clarinet' },
  { value: 'saxophone', label: 'Saxophone' },
  { value: 'cello', label: 'Cello' },
  { value: 'viola', label: 'Viola' },
  { value: 'drums', label: 'Drums' },
];

const keys = [
  'C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'
];

const octaveShifts = [
  { value: -2, label: '2 Octaves Down' },
  { value: -1, label: '1 Octave Down' },
  { value: 0, label: 'No Change' },
  { value: 1, label: '1 Octave Up' },
  { value: 2, label: '2 Octaves Up' },
];

export default function TranspositionPanel({ musicSheetId }: TranspositionPanelProps) {
  const [transpositions, setTranspositions] = useState<Transposition[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  
  // Form state
  const [selectedInstrument, setSelectedInstrument] = useState('');
  const [selectedKey, setSelectedKey] = useState('');
  const [selectedOctave, setSelectedOctave] = useState(0);

  useEffect(() => {
    loadTranspositions();
  }, [musicSheetId]);

  const loadTranspositions = async () => {
    try {
      setLoading(true);
      const response = await transpositionService.getTranspositions(musicSheetId);
      setTranspositions(response.data);
    } catch (error) {
      console.error('Failed to load transpositions');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTransposition = async () => {
    if (!selectedInstrument) {
      toast.error('Please select an instrument');
      return;
    }

    setCreating(true);
    try {
      await transpositionService.createTransposition({
        music_sheet_id: musicSheetId,
        instrument: selectedInstrument,
        key: selectedKey || undefined,
        octave_shift: selectedOctave,
      });
      
      toast.success('Transposition created successfully!');
      loadTranspositions();
      
      // Reset form
      setSelectedInstrument('');
      setSelectedKey('');
      setSelectedOctave(0);
    } catch (error: any) {
      toast.error(error.message || 'Failed to create transposition');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteTransposition = async (id: number) => {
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

  return (
    <div className="space-y-6">
      {/* Create New Transposition */}
      <Card className="border-0 shadow-md bg-white">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Repeat className="h-5 w-5 text-blue-600" />
            <span>Create Transposition</span>
          </CardTitle>
          <CardDescription>Generate sheet music adapted for different instruments and keys</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="instrument">Instrument</Label>
              <Select value={selectedInstrument} onValueChange={setSelectedInstrument}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose instrument" />
                </SelectTrigger>
                <SelectContent>
                  {instruments.map((instrument) => (
                    <SelectItem key={instrument.value} value={instrument.value}>
                      {instrument.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="key">Key (Optional)</Label>
              <Select value={selectedKey} onValueChange={setSelectedKey}>
                <SelectTrigger>
                  <SelectValue placeholder="Select key" />
                </SelectTrigger>
                <SelectContent>
                  {keys.map((key) => (
                    <SelectItem key={key} value={key}>
                      {key}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="octave">Octave Shift</Label>
              <Select value={selectedOctave.toString()} onValueChange={(value) => setSelectedOctave(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {octaveShifts.map((shift) => (
                    <SelectItem key={shift.value} value={shift.value.toString()}>
                      {shift.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <Button 
            onClick={handleCreateTransposition}
            disabled={creating || !selectedInstrument}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {creating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                Creating...
              </>
            ) : (
              <>
                <Repeat className="h-4 w-4 mr-2" />
                Create Transposition
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Existing Transpositions */}
      <Card className="border-0 shadow-md bg-white">
        <CardHeader>
          <CardTitle>Existing Transpositions</CardTitle>
          <CardDescription>Manage your instrument-specific sheet music versions</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            </div>
          ) : transpositions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Music className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No transpositions created yet</p>
              <p className="text-sm">Create your first transposition above</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transpositions.map((transposition) => (
                <div key={transposition.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:border-gray-200 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className="bg-blue-100 p-2 rounded-full">
                      <Music className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {instruments.find(i => i.value === transposition.instrument)?.label || transposition.instrument}
                      </p>
                      <div className="flex items-center space-x-3 mt-1 text-sm text-gray-500">
                        {transposition.key && (
                          <span>Key: {transposition.key}</span>
                        )}
                        {transposition.octave_shift !== 0 && (
                          <span>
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
                      onClick={() => handleDeleteTransposition(transposition.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}