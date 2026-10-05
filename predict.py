import tensorflow as tf
from PIL import Image
import numpy as np

# Load model
model = tf.keras.models.load_model(
    "model/final_model.keras",
    compile=False
)

# Image path
image_path = "test_image.png"

# DR class names
class_names = [
    "No Diabetic Retinopathy",
    "Mild Diabetic Retinopathy",
    "Moderate Diabetic Retinopathy",
    "Severe Diabetic Retinopathy",
    "Proliferative Diabetic Retinopathy"
]

# Load and prepare image
image = Image.open(image_path).convert("RGB")
image = image.resize((224, 224))

# Convert to NumPy array
image_array = np.array(image, dtype=np.float32)

# Add batch dimension
image_array = np.expand_dims(image_array, axis=0)

# Make prediction
prediction = model.predict(image_array, verbose=0)

# Get predicted class
predicted_class = np.argmax(prediction[0])
confidence = np.max(prediction[0]) * 100

# Display result
print("\n===== GlucoVision Screening Result =====")
print("Prediction:", class_names[predicted_class])
print("Confidence:", f"{confidence:.2f}%")

print("\nAll class probabilities:")

for i, probability in enumerate(prediction[0]):
    print(f"{class_names[i]}: {probability * 100:.2f}%")

print("========================================")