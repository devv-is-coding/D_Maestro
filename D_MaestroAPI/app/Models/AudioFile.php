<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;


class AudioFile extends Model
{
    use SoftDeletes;

    protected $table = 'audio_files';

    protected $fillable = [
        'user_id',
        'filename',
        'filepath',
        'status',
        'created_by'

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
    public function audioUser()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function deletedBy()
    {
        return $this->belongsTo(User::class, 'deleted_by');
    }
    public function audio()
    {
        return $this->hasMany(MusicSheet::class, 'audio_id');
    }

}
