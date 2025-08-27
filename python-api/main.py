from fastapi import FastAPI, Form, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from services import audio_processor, practice_evaluator, transposer
import os
import logging
from typing import Optional

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Music Processing API",
    description="API for audio processing, practice evaluation, and music transposition",
    version="1.0.0"
)

# CORS middleware - CRITICAL for Laravel communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins in development
    allow_credentials=True,
    allow_methods=["*"],  # Allow all methods
    allow_headers=["*"],  # Allow all headers
)

@app.get("/")
async def root():
    return {"message": "Music Processing API is running", "status": "active"}

@app.post("/process-audio")
async def process_audio(
    file_path: str = Form(..., description="Path to the audio file"),
    audio_id: int = Form(..., description="Audio file ID")
):
    """
    Process audio file and convert to music sheet
    """
    try:
        logger.info(f"Processing audio: file_path={file_path}, audio_id={audio_id}")
        
        # Check if file exists
        if not os.path.exists(file_path):
            logger.error(f"File not found: {file_path}")
            return {
                "status": False,
                "error": f"File not found: {file_path}",
                "audio_id": audio_id
            }
        
        # Process the audio
        result = audio_processor.convert_audio_to_sheet(file_path, audio_id)
        
        logger.info(f"Audio processing successful: {result}")
        return {
            "status": True,
            "audio_id": audio_id,
            "sheet": result
        }
        
    except Exception as e:
        logger.error(f"Error processing audio: {str(e)}")
        return {
            "status": False,
            "error": str(e),
            "audio_id": audio_id
        }

@app.post("/evaluate-practice")
async def evaluate_practice(
    file_path: str = Form(..., description="Path to the practice audio"),
    music_sheet_id: int = Form(..., description="Music sheet ID"),
    practice_id: int = Form(..., description="Practice session ID")
):
    """
    Evaluate practice session against reference music sheet
    """
    try:
        logger.info(f"Evaluating practice: file_path={file_path}, sheet_id={music_sheet_id}, practice_id={practice_id}")
        
        if not os.path.exists(file_path):
            return {
                "status": False,
                "error": f"File not found: {file_path}",
                "practice_id": practice_id
            }
        
        result = practice_evaluator.evaluate(file_path, music_sheet_id)
        
        return {
            "status": True,
            "practice_id": practice_id,
            "music_sheet_id": music_sheet_id,
            **result
        }
        
    except Exception as e:
        logger.error(f"Error evaluating practice: {str(e)}")
        return {
            "status": False,
            "error": str(e),
            "practice_id": practice_id
        }

@app.post("/transpose")
async def transpose(
    music_sheet_id: int = Form(..., description="Music sheet ID"),
    instrument: str = Form(..., description="Target instrument"),
    transposition_id: int = Form(..., description="Transposition ID")
):
    """
    Transpose music sheet to different instrument
    """
    try:
        logger.info(f"Transposing: sheet_id={music_sheet_id}, instrument={instrument}, transposition_id={transposition_id}")
        
        result = transposer.transpose(music_sheet_id, instrument)
        
        return {
            "status": True,
            "transposition_id": transposition_id,
            "music_sheet_id": music_sheet_id,
            "instrument": instrument,
            **result
        }
        
    except Exception as e:
        logger.error(f"Error transposing: {str(e)}")
        return {
            "status": False,
            "error": str(e),
            "transposition_id": transposition_id
        }

# Alternative endpoint for file upload instead of file path
@app.post("/process-audio-upload")
async def process_audio_upload(
    audio_file: UploadFile = File(..., description="Audio file upload"),
    audio_id: int = Form(..., description="Audio file ID")
):
    """
    Alternative endpoint that accepts file upload instead of file path
    """
    try:
        # Create temp directory if it doesn't exist
        os.makedirs("temp_uploads", exist_ok=True)
        
        # Save uploaded file
        temp_path = f"temp_uploads/{audio_file.filename}"
        with open(temp_path, "wb") as f:
            content = await audio_file.read()
            f.write(content)
        
        logger.info(f"Processing uploaded audio: {audio_file.filename}, audio_id={audio_id}")
        
        # Process the audio
        result = audio_processor.convert_audio_to_sheet(temp_path, audio_id)
        
        # Clean up temp file
        os.remove(temp_path)
        
        return {
            "status": True,
            "audio_id": audio_id,
            "sheet": result
        }
        
    except Exception as e:
        logger.error(f"Error processing uploaded audio: {str(e)}")
        return {
            "status": False,
            "error": str(e),
            "audio_id": audio_id
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000, log_level="info")