from fastapi import FastAPI, UploadFile, File
import tempfile
import os

from backend.predictor import predict_image


app = FastAPI()


@app.get("/")
def home():
    return {
        "message": "GlucoVision backend is running!"
    }


@app.post("/predict")
async def predict(file: UploadFile = File(...)):

    # Create a temporary file
    suffix = os.path.splitext(file.filename)[1]

    with tempfile.NamedTemporaryFile(
        delete=False,
        suffix=suffix
    ) as temp_file:

        contents = await file.read()

        temp_file.write(contents)

        temp_path = temp_file.name

    try:

        # Send image to our AI model
        result = predict_image(temp_path)

        return result

    finally:

        # Delete temporary image
        os.remove(temp_path)