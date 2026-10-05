import { useState } from "react";
import "./App.css";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [patientDetails, setPatientDetails] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

    if (!isLoggedIn) {
    return (
      <div className="login-page">
        <div className="login-card">
          <div className="logo-icon">G</div>

          <h1>GlucoVision</h1>

          <p>AI-Powered Diabetic Retinopathy Screening</p>

          <h2>Login</h2>

          <input
            type="text"
            placeholder="Username"
            className="login-input"
          />

          <input
            type="password"
            placeholder="Password"
            className="login-input"
          />

          <button
            className="login-button"
            onClick={() => setIsLoggedIn(true)}
          >
            Login
          </button>

          <small>Demo login — any username and password will work</small>
        </div>
      </div>
    );
  }


  const handleImageChange = (event) => {
    const file = event.target.files[0];

    if (file) {
      setSelectedFile(file);
      setSelectedImage(URL.createObjectURL(file));
      setResult(null);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      // Handle rejected images from the backend
      if (data.status === "rejected") {
        setError(data.reason || "The image was rejected.");
        return;
      }

      // Handle other API errors
      if (!response.ok) {
        throw new Error(data.detail || "Prediction failed.");
      }

      // Successful prediction
      setResult(data);
    } catch (err) {
      setError(err.message || "Unable to connect to the prediction server.");
    } finally {
      setIsLoading(false);
    }
  };

    if (!patientDetails) {
    return (
      <div className="patient-page">
        <div className="patient-card">
          <h1>Patient Details</h1>

          <p>Please enter the patient's basic information before screening.</p>

          <form
            onSubmit={(event) => {
              event.preventDefault();

              const formData = new FormData(event.target);

              setPatientDetails({
                name: formData.get("name"),
                age: formData.get("age"),
                sex: formData.get("sex"),
              });
            }}
          >
            <input
              type="text"
              name="name"
              placeholder="Patient Name"
              required
            />

            <input
              type="number"
              name="age"
              placeholder="Age"
              min="1"
              max="120"
              required
            />

            <select name="sex" required defaultValue="">
              <option value="" disabled>
                Select Sex
              </option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>

            <button type="submit">
              Continue to Screening
            </button>
          </form>
        </div>
      </div>
    );
  }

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
            <button
              className="analyze-button"
              onClick={handleAnalyze}
              disabled={isLoading}
            >
              {isLoading ? "Analyzing..." : "Analyze Image"}
            </button>
          )}

          {error && (
            <p className="error-message">
              {error}
            </p>
          )}

          {result && (
            <section className="results-card">
              <h3>Analysis Result</h3>

              <h4>{result.prediction}</h4>

              <p>
                Confidence: {Number(result.confidence).toFixed(2)}%
              </p>

              <h4>Class Probabilities</h4>

              <ul>
                {Object.entries(result.probabilities).map(
                  ([className, probability]) => (
                    <li key={className}>
                      <span>{className}</span>
                      <span>
                        {Number(probability).toFixed(2)}%
                      </span>
                    </li>
                  )
                )}
              </ul>

              {result.heatmap_path && (
                <div className="heatmap-section">
                  <h4>Grad-CAM Explanation</h4>

                  <img
                    src={`http://127.0.0.1:8000${result.heatmap_path}`}
                    alt="Grad-CAM heatmap showing regions that influenced the prediction"
                    className="heatmap-image"
                  />
                </div>
              )}
            </section>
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

        <p className="disclaimer">
          This tool is intended for screening support and research purposes
          only. It is not a medical diagnosis and should not replace
          evaluation by a qualified healthcare professional.
        </p>
      </footer>
    </div>
  );
}

export default App;