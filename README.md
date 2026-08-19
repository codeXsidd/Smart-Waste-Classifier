# Smart Waste Classifier

This full-stack application uses an AI model (`model.keras`) to automatically classify waste from images (or camera captures) and recommends the proper recycling or disposal bin.

## Features
- **AI Waste Classification**: Identifies 12 different waste materials using an optimized MobileNetV2 architecture.
- **Smart Bin Recommendation**: Automatically maps the predicted waste to the correct disposal bin (e.g., Plastic/Dry Waste, Glass Recycling).
- **Camera Capture**: Live browser integration to snap pictures of waste instantly.
- **Drag & Drop Uploads**: Seamless UI for uploading images from your device.
- **Confidence Scoring**: Graceful fallback when the AI is unsure (< 40% confidence).
- **FastAPI Backend**: High performance API for serving predictions.
- **React Frontend**: Modern, beautiful, and responsive UI built with Vite and Tailwind CSS.

## Architecture

```
Frontend (React + Vite)
      ↓ (Multipart Form Data)
FastAPI Backend (POST /predict)
      ↓
Preprocessing (Resize to 224x224)
      ↓
model.keras (Inference)
      ↓
Classification (Class + Confidence)
      ↓
Waste Mapping (Bin, Recyclability, Disposal instructions)
      ↓ (JSON)
Frontend UI Display
```

## Installation & Setup

### 1. Backend Setup
The backend is built with Python and FastAPI.

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# Mac/Linux
# source venv/bin/activate

pip install -r requirements.txt

# Start the server (runs on http://localhost:8000)
uvicorn main:app --reload
```

### 2. Frontend Setup
The frontend is built with React, Vite, and Tailwind.

```bash
cd frontend
npm install

# Start the development server (runs on http://localhost:5173)
npm run dev
```

## API Documentation

### `GET /`
Health check endpoint.
```json
{
    "status": "running",
    "model": "loaded"
}
```

### `GET /classes`
Returns the 12 supported classes loaded from `class_names.json`.
```json
{
    "classes": [
        "battery", "biological", "brown-glass", "cardboard", "clothes", 
        "green-glass", "metal", "paper", "plastic", "shoes", "trash", "white-glass"
    ]
}
```

### `POST /predict`
Submit an image for analysis.
- **Headers**: `multipart/form-data`
- **Body**: `file` (the image file: jpg, jpeg, png, webp)

**Response:**
```json
{
    "success": true,
    "class": "plastic",
    "confidence": 94.32,
    "bin": "Plastic / Dry Waste",
    "disposal": "Clean the item and place it in the appropriate plastic/dry waste recycling stream.",
    "recyclable": true,
    "top_predictions": [
        { "class": "plastic", "confidence": 94.32 },
        { "class": "cardboard", "confidence": 2.15 },
        { "class": "paper", "confidence": 1.10 }
    ]
}
```
