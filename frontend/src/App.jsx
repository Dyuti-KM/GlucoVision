import { useState } from "react";
import "./App.css";

function App() {
  const [selectedImage, setSelectedImage] = useState(null);

  const handleImageChange = (event) => {
    const file = event.target.files[0];

    if (file) {
      setSelectedImage(URL.createObjectURL(file));
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <div className="logo-icon">G</div>
          <div>
            <h1>GlucoVision</h1>
            <p>AI-Powered Diabetic Retinopathy Screening</p>
          </div>
        </div>
      </header>

      <main className="main-content">
        <section className="hero">
          <h2>Diabetic Retinopathy Screening</h2>
          <p>
            Upload a retinal image and let GlucoVision analyze it using
            artificial intelligence.
          </p>
        </section>

        <section className="upload-card">
          <h3>Upload Retinal Image</h3>

          <label className="upload-area">
            {selectedImage ? (
              <img
                src={selectedImage}
                alt="Selected retinal image"
                className="preview-image"
              />
            ) : (
              <>
                <div className="upload-icon">↑</div>
                <h4>Choose a retinal image</h4>
                <p>PNG, JPG or JPEG</p>
              </>
            )}

            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={handleImageChange}
              hidden
            />
          </label>

          {selectedImage && (
            <button className="analyze-button">
              Analyze Image
            </button>
          )}
        </section>

        <section className="info-section">
          <div className="info-card">
            <h3>AI Screening</h3>
            <p>
              Our AI model analyzes the retinal image and estimates the
              severity of diabetic retinopathy.
            </p>
          </div>

          <div className="info-card">
            <h3>Explainable AI</h3>
            <p>
              Grad-CAM highlights the retinal regions that influenced the
              model's prediction.
            </p>
          </div>

          <div className="info-card">
            <h3>Accessible</h3>
            <p>
              Designed with simple workflows suitable for healthcare
              screening in rural settings.
            </p>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>GlucoVision • AI-assisted screening prototype</p>
      </footer>
    </div>
  );
}

export default App;