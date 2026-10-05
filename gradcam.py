import tensorflow as tf
from PIL import Image
import numpy as np
import cv2


# ============================================================
# 1. LOAD MODEL
# ============================================================

model = tf.keras.models.load_model(
    "model/final_model.keras",
    compile=False
)


# ============================================================
# 2. IMAGE PATH
# ============================================================

image_path = "test_image.png"


# ============================================================
# 3. CLASS NAMES
# ============================================================

class_names = [
    "No Diabetic Retinopathy",
    "Mild Diabetic Retinopathy",
    "Moderate Diabetic Retinopathy",
    "Severe Diabetic Retinopathy",
    "Proliferative Diabetic Retinopathy"
]


# ============================================================
# 4. LOAD IMAGE
# ============================================================

image = Image.open(image_path).convert("RGB")
image = image.resize((224, 224))

image_array = np.array(image, dtype=np.float32)
image_array = np.expand_dims(image_array, axis=0)


# ============================================================
# 5. NORMAL MODEL PREDICTION
# ============================================================

prediction = model.predict(image_array, verbose=0)

predicted_class = np.argmax(prediction[0])
confidence = np.max(prediction[0]) * 100

print("\n===== GlucoVision Grad-CAM =====")
print("Prediction:", class_names[predicted_class])
print("Confidence:", f"{confidence:.2f}%")


# ============================================================
# 6. GET EFFICIENTNET MODEL
# ============================================================

efficientnet = model.get_layer("efficientnetb0")


# ============================================================
# 7. CREATE A GRADIENT TAPE
# ============================================================

with tf.GradientTape() as tape:

    # Run the image through EfficientNet
    efficientnet_output = efficientnet(image_array, training=False)

    # Continue through the remaining layers of the main model
    x = efficientnet_output

    for layer in model.layers:

        # Skip EfficientNet because we already ran it
        if layer.name == "efficientnetb0":
            continue

        # Skip the original input layer
        if isinstance(layer, tf.keras.layers.InputLayer):
            continue

        x = layer(x)

    predictions = x

    # Get score for predicted class
    class_score = predictions[:, predicted_class]


# ============================================================
# 8. GET GRADIENTS
# ============================================================

# We need the final convolutional feature maps.
#
# The EfficientNet model contains the "top_conv" layer.
# We will create a separate model that outputs this layer.

target_layer = efficientnet.get_layer("top_conv")

feature_model = tf.keras.models.Model(
    inputs=efficientnet.input,
    outputs=target_layer.output
)


# Run the image through the feature model
with tf.GradientTape() as tape:

    feature_maps = feature_model(image_array, training=False)

    # Run the feature maps through EfficientNet's remaining layers
    x = feature_maps

    # Find the layers after top_conv
    found_target = False

    for layer in efficientnet.layers:

        if layer.name == "top_conv":
            found_target = True
            continue

        if found_target:
            x = layer(x)

    # Now x should be EfficientNet's output
    efficientnet_features = x


# ============================================================
# 9. ALTERNATIVE GRADIENT CALCULATION
# ============================================================

# Build a model from top_conv output to EfficientNet output

post_conv_layers = []
found_target = False

for layer in efficientnet.layers:

    if layer.name == "top_conv":
        found_target = True
        continue

    if found_target:
        post_conv_layers.append(layer)


with tf.GradientTape() as tape:

    conv_output = feature_model(image_array, training=False)

    x = conv_output

    for layer in post_conv_layers:
        x = layer(x)

    # EfficientNet output
    efficientnet_result = x

    # Pass through the main model's layers after EfficientNet
    x = efficientnet_result

    for layer in model.layers:

        if layer.name == "efficientnetb0":
            continue

        if isinstance(layer, tf.keras.layers.InputLayer):
            continue

        x = layer(x)

    final_predictions = x

    class_score = final_predictions[:, predicted_class]


# ============================================================
# 10. CALCULATE GRADIENTS
# ============================================================

grads = tape.gradient(
    class_score,
    conv_output
)


# ============================================================
# 11. GRAD-CAM
# ============================================================

# Average gradients over height and width
pooled_grads = tf.reduce_mean(
    grads,
    axis=(1, 2)
)

conv_output = conv_output[0]
pooled_grads = pooled_grads[0]

# Weight each feature map
heatmap = conv_output @ pooled_grads[..., tf.newaxis]

heatmap = tf.squeeze(heatmap)

# ReLU
heatmap = tf.maximum(heatmap, 0)

# Normalize
max_heatmap = tf.reduce_max(heatmap)

if max_heatmap > 0:
    heatmap = heatmap / max_heatmap

heatmap = heatmap.numpy()


# ============================================================
# 12. RESIZE HEATMAP
# ============================================================

heatmap = np.uint8(255 * heatmap)

heatmap = cv2.resize(
    heatmap,
    (224, 224)
)


# ============================================================
# 13. CREATE HEATMAP IMAGE
# ============================================================

heatmap_color = cv2.applyColorMap(
    heatmap,
    cv2.COLORMAP_JET
)


# ============================================================
# 14. PREPARE ORIGINAL IMAGE
# ============================================================

original_image = np.array(image)

original_image = cv2.cvtColor(
    original_image,
    cv2.COLOR_RGB2BGR
)


# ============================================================
# 15. OVERLAY HEATMAP
# ============================================================

overlay = cv2.addWeighted(
    original_image,
    0.6,
    heatmap_color,
    0.4,
    0
)


# ============================================================
# 16. SAVE RESULT
# ============================================================

output_path = "gradcam_result.jpg"

cv2.imwrite(
    output_path,
    overlay
)


print("\nGrad-CAM heatmap generated successfully!")
print("Saved as:", output_path)
print("\nThe heatmap highlights regions that influenced")
print("the model's prediction.")