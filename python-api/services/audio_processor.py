import librosa
import music21
import os
import logging
from typing import Dict, Any

logger = logging.getLogger(__name__)

def convert_audio_to_sheet(file_path: str, audio_id: int) -> Dict[str, Any]:
    try:
        logger.info(f"Starting audio processing for {file_path}")
        
        # Load audio file
        y, sr = librosa.load(file_path, sr=None)
        logger.info(f"Audio loaded: {len(y)} samples at {sr}Hz")
        
        # Extract pitches
        pitches, magnitudes = librosa.piptrack(y=y, sr=sr, fmin=50, fmax=2000)
        notes = []
        
        for t in range(pitches.shape[1]):
            index = magnitudes[:, t].argmax()
            pitch = pitches[index, t]
            if pitch > 0:
                try:
                    note_name = librosa.hz_to_note(pitch).replace('♯', '#')
                    notes.append({
                        'time': t * (len(y) / sr / pitches.shape[1]),
                        'pitch': pitch,
                        'note': note_name,
                        'magnitude': magnitudes[index, t]
                    })
                except Exception:
                    continue
        
        logger.info(f"Extracted {len(notes)} notes from audio")
        
        # Create music21 score
        score = music21.stream.Score()
        part = music21.stream.Part()
        
        if len(notes) == 0:
            # Ensure at least one rest for a valid score
            rest = music21.note.Rest()
            rest.duration = music21.duration.Duration(1.0)
            part.append(rest)
        else:
            max_notes = min(50, len(notes))
            for note_info in notes[:max_notes]:
                try:
                    note = music21.note.Note(note_info['note'])
                    note.duration = music21.duration.Duration(1.0)
                    part.append(note)
                except Exception:
                    continue
        
        score.append(part)
        
        # Estimate key signature safely
        try:
            key = score.analyze('key')
            key_signature = f"{key.tonic.name} {key.mode}"
        except Exception:
            key_signature = 'C major'
        
        # Extract tempo safely
        features = extract_audio_features(file_path)
        tempo = float(features.get('tempo', 120.0))
        
        # Ensure output directory exists
        os.makedirs("outputs/sheets", exist_ok=True)
        musicxml_path = f"outputs/sheets/sheet_{audio_id}.musicxml"
        midi_path = f"outputs/sheets/sheet_{audio_id}.mid"
        
        # Export MusicXML and MIDI safely
        try:
            score.write('musicxml', fp=musicxml_path)
        except Exception:
            musicxml_path = None
        try:
            score.write('midi', fp=midi_path)
        except Exception:
            midi_path = None
        
        # Extract time signature safely
        ts_list = score.parts[0].getTimeSignatures()
        if ts_list:
            ts_obj = ts_list[0]
            time_signature = f"{ts_obj.numerator}/{ts_obj.denominator}"
        else:
            time_signature = "4/4"
        
        return {
            "musicxml_path": musicxml_path,
            "midi_path": midi_path,
            "total_notes": len(notes),
            "sample_notes": [n['note'] for n in notes[:10]],
            "duration_seconds": len(y) / sr,
            "key_signature": key_signature,
            "tempo": tempo,
            "time_signature": time_signature
        }
        
    except Exception as e:
        logger.error(f"Error in audio processing: {str(e)}")
        return {
            "status": False,
            "error": f"Audio processing failed: {str(e)}",
            "audio_id": audio_id
        }


def extract_audio_features(file_path: str) -> Dict[str, Any]:
    """
    Extract additional audio features for analysis
    """
    try:
        y, sr = librosa.load(file_path)
        tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
        chroma = librosa.feature.chroma_stft(y=y, sr=sr)
        mfcc = librosa.feature.mfcc(y=y, sr=sr)
        return {
            "tempo": float(tempo) if tempo is not None else 120.0,
            "beats": len(beat_frames),
            "chroma_shape": chroma.shape,
            "mfcc_shape": mfcc.shape,
            "duration": len(y) / sr
        }
    except Exception as e:
        logger.error(f"Error extracting features: {str(e)}")
        return {"tempo": 120.0, "error": str(e)}
