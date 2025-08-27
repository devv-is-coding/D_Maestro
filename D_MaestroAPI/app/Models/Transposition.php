<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Transposition extends Model
{
    use SoftDeletes;

    protected $table = 'transpositions';

    protected $fillable = [
        'music_sheet_id',
        'instrument',
        'transposed_midi_path',
        'transposed_musicxml_path',
    ];
    protected $hidden = [
        'is_deleted'
    ];
    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
        'is_deleted' => 'boolean',
    ];

    public function musicSheet()
    {
        return $this->belongsTo(MusicSheet::class,'music_sheet_id');
    }
    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function deletedBy()
    {
        return $this->belongsTo(User::class, 'deleted_by');
    }



}
