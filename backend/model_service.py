import json
import os
import tensorflow as tf
import numpy as np

# Global variables to store the loaded model and classes
MODEL = None
CLASS_NAMES = []

def load_model_and_classes():
    global MODEL, CLASS_NAMES
    
    # Define paths
    base_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(base_dir, "models", "model.keras")
    classes_path = os.path.join(base_dir, "models", "class_names.json")
    
    # Load Classes
    if not os.path.exists(classes_path):
        raise FileNotFoundError(f"class_names.json not found at {classes_path}")
        
    with open(classes_path, "r") as f:
        CLASS_NAMES = json.load(f)
        
    # Load Model
    if not os.path.exists(model_path):
        raise FileNotFoundError(f"model.keras not found at {model_path}")
        
    print("Loading model...")
    MODEL = tf.keras.models.load_model(model_path)
    print("Model loaded successfully.")
    
    # Safety Validation Check
    output_shape = MODEL.output_shape
    num_classes = output_shape[-1]
    
    if num_classes != len(CLASS_NAMES):
        raise ValueError(
            f"Model has {num_classes} output classes but class_names.json contains {len(CLASS_NAMES)} classes. "
            f"Please correct class_names.json before starting the server."
        )

def predict_image(img_array: np.ndarray, top_k: int = 3):
    """
    Run inference and return top predictions.
    """
    if MODEL is None:
        raise RuntimeError("Model is not loaded.")
        
    predictions = MODEL.predict(img_array)[0] # get first item in batch
    
    # Get top K indices sorted by confidence (descending)
    top_indices = np.argsort(predictions)[-top_k:][::-1]
    
    top_predictions = []
    for idx in top_indices:
        top_predictions.append({
            "class": CLASS_NAMES[idx],
            "confidence": float(predictions[idx]) * 100.0  # Convert to percentage
        })
        
    # The first one is the best prediction
    best_prediction = top_predictions[0]
    
    return best_prediction, top_predictions

def get_all_classes():
    return CLASS_NAMES
