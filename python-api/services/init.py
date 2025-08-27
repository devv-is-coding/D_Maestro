# Make services available as a package
from .audio_processor import convert_audio_to_sheet, extract_audio_features
from .practice_evaluator import evaluate
from .transposer import transpose

__all__ = [
    'convert_audio_to_sheet',
    'extract_audio_features',
    'evaluate',
    'transpose'
]