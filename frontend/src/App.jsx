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

  // -------------------------
  // Dummy Login
  // -------------------------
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

  // -------------------------
  // Image Selection
  // -------------------------
  const handleImageChange = (event) => {
    const file = event.target.files[0];

    if (file) {
      setSelectedFile(file);
      setSelectedImage(URL.createObjectURL(file));
      setResult(null);
      setError(null);
    }
  };

  // -------------------------
  // Analyze Image
  // -------------------------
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

      // Handle rejected images
      if (data.status === "rejected") {
        setError(data.reason || "The image was rejected.");
        return;
      }

      // Handle API errors
      if (!response.ok) {
        throw new Error(data.detail || "Prediction failed.");
      }

      // Successful prediction
      setResult(data);
    } catch (err) {
      setError(
        err.message || "Unable to connect to the prediction server."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // -------------------------
  // Download Screening Result
  // -------------------------
  const handleDownloadResult = () => {
    if (!result) return;

    const report = `
GlucoVision
AI-Assisted Diabetic Retinopathy Screening

Patient Name: ${patientDetails?.name || "N/A"}
Age: ${patientDetails?.age || "N/A"}
Sex: ${patientDetails?.sex || "N/A"}

Screening Result
----------------
Prediction: ${result.prediction}
Confidence: ${Number(result.confidence).toFixed(2)}%

Class Probabilities
-------------------
${Object.entries(result.probabilities)
  .map(
    ([className, probability]) =>
      `${className}: ${Number(probability).toFixed(2)}%`
  )
  .join("\n")}

Grad-CAM Explanation
--------------------
Highlighted regions indicate areas of the retinal image that contributed most strongly to the model's prediction.

Medical Notice
--------------
This is an AI-assisted screening result and is not a medical diagnosis.
Clinical evaluation by a qualified eye-care professional is recommended.
`;

    const blob = new Blob([report], {
      type: "text/plain",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `GlucoVision-${
      patientDetails?.name || "screening"
    }-result.txt`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const handleNewScreening = () => {
  setPatientDetails(null);
  setSelectedImage(null);
  setSelectedFile(null);
  setResult(null);
  setError(null);
};
  // -------------------------
  // Patient Details
  // -------------------------
  if (!patientDetails) {
    return (
      <div className="patient-page">
        <div className="patient-card">
          <h1>Patient Details</h1>

          <p>
            Please enter the patient's basic information before screening.
          </p>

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

  // -------------------------
  // Main Screening Page
  // -------------------------
  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <div className="logo-icon">G</div>

          <div>
            <h1>GlucoVision</h1>

            <p>
              AI-Powered Diabetic Retinopathy Screening
            </p>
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

  <div className="patient-summary">
    <h3>Patient Information</h3>

    <div className="patient-summary-details">
      <div>
        <span>Name</span>
        <strong>{patientDetails.name}</strong>
      </div>

      <div>
        <span>Age</span>
        <strong>{patientDetails.age}</strong>
      </div>

      <div>
        <span>Sex</span>
        <strong>{patientDetails.sex}</strong>
      </div>
    </div>
  </div>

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
                Confidence:{" "}
                {Number(result.confidence).toFixed(2)}%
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

                  <p>
                    Highlighted regions indicate areas of the retinal
                    image that contributed most strongly to the model's
                    prediction.
                  </p>

                  <img
                    src={`http://127.0.0.1:8000${result.heatmap_path}`}
                    alt="Grad-CAM heatmap showing regions that influenced the prediction"
                    className="heatmap-image"
                  />
                </div>
              )}

              {/* Download button will use the function above */}
              <button
                className="download-button"
                onClick={handleDownloadResult}
              >
                Download Screening Result
              </button>
              <button className="new-screening-button" onClick={handleNewScreening}>
  New Screening
</button>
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
          This is an AI-assisted screening result and is not a medical
          diagnosis. Clinical evaluation by a qualified eye-care
          professional is recommended.
        </p>
      </footer>
    </div>
  );
}

export default App;