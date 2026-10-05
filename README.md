# GlucoVision 🩺👁️

**Explainable AI for Diabetic Retinopathy Screening**

GlucoVision is a hackathon prototype designed to support diabetic retinopathy (DR) screening from retinal fundus images. It combines a pretrained deep-learning model with **Grad-CAM explainability** and **retinal image quality validation** to provide an interpretable screening result.

> **Medical disclaimer:** GlucoVision is a research/hackathon prototype and is **not a medical diagnostic tool**. Its predictions should not replace evaluation by a qualified ophthalmologist or other healthcare professional.

## ✨ Key Features

- **5-class diabetic retinopathy classification**
  - No Diabetic Retinopathy
  - Mild Diabetic Retinopathy
  - Moderate Diabetic Retinopathy
  - Severe Diabetic Retinopathy
  - Proliferative Diabetic Retinopathy
- Confidence score for the predicted class
- Class probabilities for all five DR categories
- **Grad-CAM visual explanation**
- Retinal image-quality validation:
  - Minimum resolution
  - Brightness
  - Blur detection
- FastAPI backend
- React + Vite frontend

## 🏗️ System Workflow

```text
Retinal Image
      │
      ▼
Image Quality Check
      │
      ├── Poor quality ──► Reject image + reason
      │
      ▼
EfficientNetB0 DR Model
      │
      ├── Prediction
      ├── Confidence
      └── 5-class probabilities
      │
      ▼
Grad-CAM
      │
      ▼
Frontend
      │
      ├── Prediction
      ├── Probabilities
      └── Explainability heatmap
```

## 🛠️ Technology Stack

### Frontend
- React
- Vite
- JavaScript
- HTML/CSS

### Backend
- Python
- FastAPI
- Uvicorn
- OpenCV
- Pillow

### Machine Learning
- TensorFlow / Keras
- EfficientNetB0
- Grad-CAM

## 📁 Project Structure

```text
GlucoVision/
│
├── backend/
│   ├── main.py
│   ├── predictor.py
│   └── image_quality.py
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── model/
│   └── final_model.keras
│
├── gradcam.py
├── ml_inference.py
├── predict.py
├── patch_model.py
├── requirements.txt
├── test_image.png
└── gradcam_result.jpg
```

## 🚀 Running the Project Locally

### 1. Clone the repository

```bash
git clone https://github.com/Dyuti-KM/GlucoVision.git
cd GlucoVision
```

### 2. Create and activate the Python environment

The project uses Python 3.10.

On Windows:

```powershell
py -3.10 -m venv .venv
.venv\Scripts\Activate.ps1
```

### 3. Install backend dependencies

```powershell
pip install -r requirements.txt
```

### 4. Start the FastAPI backend

From the project root:

```powershell
uvicorn backend.main:app --reload
```

Backend:

```text
http://127.0.0.1:8000
```

Swagger API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Start the frontend

Open a **second terminal**:

```powershell
cd frontend
npm install
npm run dev
```

Vite will provide a local URL, normally:

```text
http://localhost:5173/
```

Open that URL in your browser.

## 🔌 API

### `POST /predict`

Uploads a retinal image and runs the quality check and ML inference pipeline.

**Form field:**

```text
file
```

### Successful response

```json
{
  "prediction": "Moderate Diabetic Retinopathy",
  "confidence": 43.52,
  "probabilities": {
    "No Diabetic Retinopathy": 4.78,
    "Mild Diabetic Retinopathy": 19.64,
    "Moderate Diabetic Retinopathy": 43.52,
    "Severe Diabetic Retinopathy": 18.25,
    "Proliferative Diabetic Retinopathy": 13.81
  },
  "heatmap_path": "/gradcam/gradcam_result.jpg"
}
```

### Rejected image response

If the uploaded image fails the basic quality checks:

```json
{
  "status": "rejected",
  "reason": "Image is too blurry. Please upload a clearer retinal image."
}
```

The quality gate currently checks **resolution, brightness, and blur**. These thresholds are intended for the hackathon prototype and have not been clinically validated.

## 🔎 Explainability with Grad-CAM

GlucoVision uses Grad-CAM to generate a heatmap associated with the model's prediction.

The heatmap is exposed by the backend at:

```text
/gradcam/gradcam_result.jpg
```

This allows the frontend to present both the predicted DR class and a visual indication of regions that influenced the model.

## 🧪 Testing

The backend can be tested independently through FastAPI Swagger:

```text
http://127.0.0.1:8000/docs
```

Recommended tests:

1. Upload a valid retinal image and verify prediction, probabilities, and Grad-CAM.
2. Upload a blurry retinal image and verify that it is rejected.
3. Upload an image with unsuitable brightness or resolution and verify the quality-check response.

## ⚠️ Limitations

- This is a **hackathon prototype**, not a clinically validated screening system.
- Image-quality thresholds are basic heuristic checks rather than a dedicated clinical image-quality model.
- Model predictions can be uncertain, particularly for images that differ from the model's training distribution.
- Results should be reviewed by qualified medical professionals before any clinical decision.

## 🎯 Project Goal

GlucoVision demonstrates how **AI-assisted diabetic retinopathy screening can be made more interpretable and practical** by combining automated classification, image-quality validation, and visual explanations in a simple web application.

## 👥 Team: GitPushandPray

**Project:** GlucoVision  
**Hackathon:** Zentrix Hackathon @ Sri Sai Ram Institution of Technology
