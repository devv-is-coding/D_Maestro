import librosa
import numpy as np
import logging
from typing import Dict, Any

logger = logging.getLogger(__name__)

def evaluate(audio_path: str, music_sheet_id: int) -> Dict[str, Any]:
    try:
        y, sr = librosa.load(audio_path)
        practice_tempo, _ = librosa.beat.beat_track(y=y, sr=sr)
        practice_chroma = librosa.feature.chroma_stft(y=y, sr=sr)

        # Placeholder: load reference features from MusicSheet
        reference_tempo = 120
        reference_accuracy = 0.85

        tempo_score = 1.0 - min(abs(practice_tempo - reference_tempo) / reference_tempo, 1.0)
        overall_score = (tempo_score + reference_accuracy) / 2 * 100

        feedback = generate_feedback(practice_tempo, reference_tempo, overall_score)

        return {
            "status": True,
            "score": round(overall_score, 2),
            "feedback": feedback,
            "tempo_detected": round(float(practice_tempo), 2),
            "reference_tempo": reference_tempo,
            "music_sheet_id": music_sheet_id
        }

    except Exception as e:
        logger.error(f"Error in practice evaluation: {str(e)}")
        return {
            "status": False,
            "score": 0,
            "feedback": f"Evaluation error: {str(e)}",
            "error": str(e),
            "music_sheet_id": music_sheet_id
        }


def generate_feedback(practice_tempo: float, reference_tempo: float, score: float) -> str:
    """
    Generate meaningful feedback based on performance
    """
    tempo_diff = abs(practice_tempo - reference_tempo)
    
    if score >= 90:
        return "Excellent performance! Great timing and accuracy."
    elif score >= 75:
        return "Good performance. Slight timing variations noticed."
    elif score >= 60:
        if tempo_diff > 10:
            return "Fair performance. Work on maintaining consistent tempo."
        else:
            return "Fair performance. Practice rhythm accuracy."
    else:
        return "Needs improvement. Focus on rhythm and timing. Practice with a metronome."