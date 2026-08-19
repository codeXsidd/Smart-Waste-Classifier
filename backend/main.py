from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uvicorn
import os

from model_service import load_model_and_classes, predict_image, get_all_classes
from preprocessing import preprocess_image
from waste_mapping import get_waste_info

CONFIDENCE_THRESHOLD = 40.0
ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    try:
        load_model_and_classes()
    except Exception as e:
        print(f"Failed to load model on startup: {e}")
        # In a real production scenario, you might let it crash or handle gracefully
        raise e
    yield
    # Shutdown
    pass

app = FastAPI(title="Smart Waste Classifier API", lifespan=lifespan)

# Setup CORS
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_url, "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def is_allowed_file(filename: str) -> bool:
    if not filename or "." not in filename:
        return False
    ext = filename.rsplit(".", 1)[1].lower()
    return ext in ALLOWED_EXTENSIONS

@app.get("/")
def health_check():
    return {
        "status": "running",
        "model": "loaded"
    }

@app.get("/classes")
def get_classes():
    return {
        "classes": get_all_classes()
    }

@app.post("/predict")
async def predict_endpoint(file: UploadFile = File(...)):
    if not file:
        raise HTTPException(status_code=400, detail="No image provided")
        
    if not is_allowed_file(file.filename):
        raise HTTPException(status_code=400, detail="Unsupported file type. Please upload a jpg, jpeg, png, or webp.")
    
    try:
        # Read file contents
        contents = await file.read()
        
        # Prevent empty files
        if len(contents) == 0:
            raise HTTPException(status_code=400, detail="Empty file")
            
        # Prevent extremely large files (e.g. > 10MB)
        if len(contents) > 10 * 1024 * 1024:
            raise HTTPException(status_code=413, detail="File too large. Maximum size is 10MB.")
        
        # Preprocess
        try:
            img_array = preprocess_image(contents, target_size=(224, 224))
        except Exception as e:
            raise HTTPException(status_code=400, detail="Invalid image file or corrupted image.")

        # Predict
        best_pred, top_preds = predict_image(img_array)
        
        # Handle low confidence
        if best_pred["confidence"] < CONFIDENCE_THRESHOLD:
            return {
                "success": True,
                "class": "unknown",
                "confidence": round(best_pred["confidence"], 2),
                "message": "The image is not confidently recognized. Please upload a clearer image.",
                "top_predictions": [{"class": p["class"], "confidence": round(p["confidence"], 2)} for p in top_preds]
            }

        # Get Bin info
        waste_info = get_waste_info(best_pred["class"])
        
        return {
            "success": True,
            "class": best_pred["class"],
            "confidence": round(best_pred["confidence"], 2),
            "bin": waste_info["bin"],
            "disposal": waste_info["disposal"],
            "recyclable": waste_info["recyclable"],
            "top_predictions": [{"class": p["class"], "confidence": round(p["confidence"], 2)} for p in top_preds]
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error during prediction: {e}")
        raise HTTPException(status_code=500, detail="Internal server error during prediction.")
    finally:
        await file.close()

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
