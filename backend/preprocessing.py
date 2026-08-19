import numpy as np
from PIL import Image
import io

def preprocess_image(image_bytes: bytes, target_size=(224, 224)) -> np.ndarray:
    """
    Preprocess the uploaded image for the model.
    The model natively contains a rescaling layer, so we only need to:
    1. Open the image.
    2. Convert to RGB (in case of RGBA/Grayscale).
    3. Resize to 224x224.
    4. Convert to numpy array.
    5. Add a batch dimension.
    """
    # Open image from bytes
    image = Image.open(io.BytesIO(image_bytes))
    
    # Ensure it's RGB
    if image.mode != "RGB":
        image = image.convert("RGB")
    
    # Resize
    image = image.resize(target_size)
    
    # Convert to array
    img_array = np.array(image)
    
    # Add batch dimension: (224, 224, 3) -> (1, 224, 224, 3)
    img_array = np.expand_dims(img_array, axis=0)
    
    return img_array
