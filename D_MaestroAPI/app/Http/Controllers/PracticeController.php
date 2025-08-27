<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Practice;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class PracticeController extends Controller
{
    /**
     * Save a practice session and get feedback from Python.
     */
    public function store(Request $request)
    {
        try {
            $data = $request->validate([
                'music_sheet_id' => 'required|exists:music_sheets,id',
                'practice_audio' => 'required|file|mimes:mp3,wav,ogg'
            ]);

            $path = $request->file('practice_audio')->store('practice_uploads', 'public');
            $absolutePath = Storage::disk('public')->path($path);

            Log::info('Practice upload', [
                'user_id' => Auth::id(),
                'music_sheet_id' => $data['music_sheet_id'],
                'file_path' => $absolutePath
            ]);

            $practice = Practice::create([
                'user_id'            => Auth::id(),
                'music_sheet_id'     => $data['music_sheet_id'],
                'practice_audio_path'=> $path,
                'created_by'         => Auth::id()
            ]);

            // Call Python API for scoring
            $pythonResponse = Http::timeout(60)
                ->retry(2, 1000)
                ->attach(
                    'practice_file',
                    file_get_contents($absolutePath),
                    basename($absolutePath)
                )->post(env('PYTHON_API_URL') . '/evaluate-practice', [
                    'music_sheet_id' => $data['music_sheet_id'],
                    'practice_id'    => $practice->id
                ]);

            Log::info('Python feedback response', [
                'status' => $pythonResponse->status(),
                'body'   => $pythonResponse->body()
            ]);

            if ($pythonResponse->successful()) {
                $result = $pythonResponse->json();

                $practice->update([
                    'score'    => $result['score'] ?? null,
                    'feedback' => $result['feedback'] ?? null
                ]);
            } else {
                Log::warning('Python API failed', [
                    'status' => $pythonResponse->status(),
                    'body' => $pythonResponse->body()
                ]);
            }

            // Reload practice with updated feedback
            $practice->refresh();

            return response()->json([
                'status'  => true,
                'message' => 'Practice session saved',
                'data'    => $practice
            ], 201);

        } catch (\Exception $e) {
            Log::error('Practice save error', [
                'message' => $e->getMessage(),
                'trace'   => $e->getTraceAsString()
            ]);

            return response()->json([
                'status' => false,
                'message' => 'Error saving practice: ' . $e->getMessage()
            ], 500);
        }
    }
}
