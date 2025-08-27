import music21
import logging
from typing import Dict, Any
import os

logger = logging.getLogger(__name__)

def transpose(music_sheet_id: int, target_instrument: str) -> Dict[str, Any]:
    """
    Transpose music sheet for a different instrument.
    """
    try:
        logger.info(f"Transposing sheet {music_sheet_id} for {target_instrument}")

        # TODO: Replace with actual sheet loading from database
        score = create_demo_score()

        # Apply transposition
        transposed_score = apply_transposition(score, target_instrument)

        # Ensure output directory exists
        os.makedirs("outputs/transpositions", exist_ok=True)

        # Save transposed MusicXML and MIDI
        musicxml_path = f"outputs/transpositions/transposed_{music_sheet_id}_{target_instrument}.musicxml"
        midi_path = f"outputs/transpositions/transposed_{music_sheet_id}_{target_instrument}.mid"
        transposed_score.write('musicxml', fp=musicxml_path)
        transposed_score.write('midi', fp=midi_path)

        return {
            "status": True,
            "music_sheet_id": music_sheet_id,
            "musicxml_path": musicxml_path,
            "midi_path": midi_path,
            "original_instrument": "Piano",  # Demo value
            "target_instrument": target_instrument,
            "transposition_applied": get_transposition_info(target_instrument)
        }

    except Exception as e:
        logger.error(f"Error in transposition: {str(e)}")
        return {
            "status": False,
            "error": str(e),
            "music_sheet_id": music_sheet_id,
            "target_instrument": target_instrument
        }


def create_demo_score() -> music21.stream.Score:
    """Create a simple demo score with a few notes."""
    score = music21.stream.Score()
    part = music21.stream.Part()

    # Demo notes
    for note_name in ['C4', 'E4', 'G4', 'C5']:
        note = music21.note.Note(note_name)
        note.duration = music21.duration.Duration(1.0)
        part.append(note)

    score.append(part)
    return score


def apply_transposition(score: music21.stream.Score, target_instrument: str) -> music21.stream.Score:
    """Apply transposition based on the instrument."""
    instrument = target_instrument.lower()
    if instrument in ['trumpet', 'clarinet']:
        return score.transpose(2)  # Bb instruments
    elif instrument in ['french horn']:
        return score.transpose(7)  # F instruments
    else:
        return score  # C instruments, no change


def get_transposition_info(instrument: str) -> str:
    """Provide human-readable transposition info."""
    instrument = instrument.lower()
    if instrument in ['trumpet', 'clarinet']:
        return "Transposed up major 2nd for Bb instrument"
    elif instrument in ['french horn']:
        return "Transposed up perfect 5th for F instrument"
    else:
        return "No transposition needed (C instrument)"
