<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\AudioFile;
use App\Models\MusicSheet;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AudioFileController extends Controller
{
    /**
     * List audio files.
     */
    public function index()
    {
        try {
            $files = AudioFile::where('is_deleted', false)
                ->orderBy('created_at', 'desc')
                ->get();

            if ($files->isEmpty()) {
                return response()->json([
                    'status' => false,
                    'message' => 'No audio files found'
                ], 404);
            }

            return response()->json([
                'status' => true,
                'data' => $files
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Error retrieving files: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Upload an audio file and trigger Python processing.
     */
    public function store(Request $request)
    {
        try {
            // Validate uploaded audio
            $request->validate([
                'audio' => 'required|file|mimes:mp3,wav,ogg'
            ]);

            $path = $request->file('audio')->store('audio_uploads', 'public');
            $filePath = Storage::disk('public')->path($path);

            Log::info('File upload details', [
                'original_name' => $request->file('audio')->getClientOriginalName(),
                'storage_path'  => $path,
                'absolute_path' => $filePath,
                'file_exists'   => file_exists($filePath),
                'file_size'     => filesize($filePath)
            ]);

            // Create AudioFile record
            $file = AudioFile::create([
                'user_id'    => Auth::id(),
                'filename'   => $request->file('audio')->getClientOriginalName(),
                'filepath'   => $path,
                'status'     => 'uploaded',
                'created_by' => Auth::id()
            ]);

            // Call Python API
            $pythonResponse = Http::timeout(60)
                ->retry(2, 1000)
                ->attach(
                    'audio_file',
                    file_get_contents($filePath),
                    basename($filePath)
                )->post(env('PYTHON_API_URL') . '/process-audio-upload', [
                    'audio_id' => $file->id
                ]);

            Log::info('Python API response', [
                'status_code'   => $pythonResponse->status(),
                'response_body' => $pythonResponse->body()
            ]);

            if (!$pythonResponse->successful()) {
                $file->update(['status' => 'failed']);
                return response()->json([
                    'status' => false,
                    'message' => "Python API returned status {$pythonResponse->status()}",
                    'error' => $pythonResponse->body(),
                    'request_details' => [
                        'url' => env('PYTHON_API_URL') . '/process-audio-upload',
                        'audio_id' => $file->id
                    ]
                ], 500);
            }

            $result = $pythonResponse->json();

            // Use top-level result keys (not ['sheet'])
           $sheetData = $result['sheet'] ?? [];

            $musicSheet = MusicSheet::create([
                'audio_id'       => $file->id,
                'musicxml_path'  => $sheetData['musicxml_path'] ?? '',
                'midi_path'      => $sheetData['midi_path'] ?? '',
                'json_notes'     => json_encode($sheetData['sample_notes'] ?? []),
                'key_signature'  => $sheetData['key_signature'] ?? '',
                'tempo'          => $sheetData['tempo'] ?? 120,
                'time_signature' => $sheetData['time_signature'] ?? '4/4',
                'created_by'     => Auth::id(),
            ]);


            $file->update([
                'status' => 'processed',
                'processing_result' => json_encode($result)
            ]);

            return response()->json([
                'status'       => true,
                'message'      => 'Audio uploaded and processed successfully',
                'data'         => $file,
                'music_sheet'  => [
                    'id'             => $musicSheet->id,
                    'audio_id'       => $musicSheet->audio_id,
                    'musicxml_path'  => $musicSheet->musicxml_path,
                    'midi_path'      => $musicSheet->midi_path,
                    'json_notes'     => json_decode($musicSheet->json_notes),
                    'key_signature'  => $musicSheet->key_signature,
                    'tempo'          => $musicSheet->tempo,
                    'time_signature' => $musicSheet->time_signature,
                    'created_at'     => $musicSheet->created_at,
                    'updated_at'     => $musicSheet->updated_at
                ],
                'python' => $result
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'status' => false,
                'message' => 'The audio failed to upload.',
                'errors'  => $e->errors()
            ], 422);

        } catch (\Exception $e) {
            Log::error('Audio upload error', [
                'message' => $e->getMessage(),
                'trace'   => $e->getTraceAsString()
            ]);

            return response()->json([
                'status'        => false,
                'message'       => 'Error uploading audio: ' . $e->getMessage(),
                'error_details' => $e->getTraceAsString()
            ], 500);
        }
    }
}
