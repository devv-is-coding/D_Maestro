<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\MusicSheet;
use App\Models\AudioFile;
use Illuminate\Support\Facades\Auth;

class MusicSheetController extends Controller
{
    /**
     * List all music sheets.
     */
    public function index()
    {
        try {
            $sheets = MusicSheet::where('is_deleted', false)
                ->orderBy('created_at', 'desc')
                ->get();

            if ($sheets->isEmpty()) {
                return response()->json([
                    'status' => false,
                    'message' => 'No music sheets found'
                ], 404);
            }

            return response()->json([
                'status' => true,
                'data' => $sheets
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Error retrieving music sheets: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Show a specific music sheet.
     */
    public function show(MusicSheet $musicSheet)
    {
        try {
            if ($musicSheet->is_deleted) {
                return response()->json([
                    'status' => false,
                    'message' => 'Music sheet not found'
                ], 404);
            }

            return response()->json([
                'status' => true,
                'data' => $musicSheet
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Error retrieving music sheet: ' . $e->getMessage()
            ], 500);
        }
    }
}
