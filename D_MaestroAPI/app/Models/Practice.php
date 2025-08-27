<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Practice extends Model
{
    use SoftDeletes;

    protected $table = 'practices';

    protected $fillable = [
        'user_id',
        'music_sheet_id',
        'practice_audio_path',
        'score',
        'feedback',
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

    public function practiceUser()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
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
