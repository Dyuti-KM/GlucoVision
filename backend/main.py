from fastapi import FastAPI, UploadFile, File
from fastapi.staticfiles import StaticFiles
import tempfile
import os

from ml_inference import run_inference
from backend.image_quality import check_image_quality

app = FastAPI()

app.mount(
    "/gradcam",
    StaticFiles(directory="."),
    name="gradcam"
)


@app.post("/predict")
async def predict(file: UploadFile = File(...)):

    suffix = os.path.splitext(file.filename)[1]

    with tempfile.NamedTemporaryFile(
        delete=False,
        suffix=suffix
    ) as temp_file:

        contents = await file.read()
        temp_file.write(contents)
        temp_path = temp_file.name

    try:
        quality_result = check_image_quality(temp_path)

        if not quality_result["valid"]:
            return {
                "status": "rejected",
                "reason": quality_result["reason"]
            }

        result = run_inference(temp_path)

        result["heatmap_path"] = "/gradcam/gradcam_result.jpg"

        return result

    finally:
        os.remove(temp_path)