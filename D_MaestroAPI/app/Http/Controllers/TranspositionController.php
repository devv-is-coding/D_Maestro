<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Transposition;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class TranspositionController extends Controller
{
    /**
     * Create a new transposition via Python API.
     */
    public function store(Request $request)
    {
        try {
            // Validate incoming request
            $data = $request->validate([
                'music_sheet_id' => 'required|exists:music_sheets,id',
                'instrument'     => 'required|string|max:255'
            ]);

            // Create initial Transposition record
            $transposition = Transposition::create([
                'music_sheet_id' => $data['music_sheet_id'],
                'instrument'     => $data['instrument'],
                'created_by'     => Auth::id()
            ]);

            // Call Python API to generate transposed files
            $pythonResponse = Http::timeout(60)
                ->retry(2, 1000)
                ->post(env('PYTHON_API_URL') . '/transpose', [
                    'music_sheet_id'   => $data['music_sheet_id'],
                    'instrument'       => $data['instrument'],
                    'transposition_id' => $transposition->id
                ]);

            if ($pythonResponse->successful()) {
                $result = $pythonResponse->json();

                // Update transposition with paths returned from Python
                $transposition->update([
                    'transposed_midi_path'     => $result['midi'] ?? null,
                    'transposed_musicxml_path' => $result['musicxml'] ?? null,
                ]);

            } else {
                Log::warning('Python API transposition failed', [
                    'status' => $pythonResponse->status(),
                    'body'   => $pythonResponse->body(),
                ]);
            }

            return response()->json([
                'status'  => true,
                'message' => 'Transposition created successfully',
                'data'    => $transposition,
            ], 201);

        } catch (\Exception $e) {
            Log::error('Transposition creation error', [
                'message' => $e->getMessage(),
                'trace'   => $e->getTraceAsString()
            ]);

            return response()->json([
                'status'  => false,
                'message' => 'Error creating transposition: ' . $e->getMessage(),
            ], 500);
        }
    }
}
