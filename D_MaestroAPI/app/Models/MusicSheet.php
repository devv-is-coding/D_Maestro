<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class MusicSheet extends Model
{
    use SoftDeletes;

    protected $table = 'music_sheets';

    protected $fillable = [
        'audio_id',
        'midi_path',
        'musicxml_path',
        'json_notes',
        'key_signature',
        'tempo',
        'time_signature'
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


    public function musicSheetPractice()
    {
        return $this->hasMany(Practice::class,'music_sheet_id');
    }
    public function musicSheetTransposition()
    {
        return $this->hasMany(Transposition::class,'music_sheet_id');
    }
    public function audio()
    {
        return $this->belongsTo(AudioFile::class, 'audio_id');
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
