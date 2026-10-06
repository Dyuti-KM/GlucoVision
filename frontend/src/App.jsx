import { useState } from "react";
import jsPDF from "jspdf";
import "./App.css";

/* =========================================================
   PDF IMAGE HELPERS
   ========================================================= */

const fileToDataURL = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      resolve(reader.result);
    };

    reader.onerror = () => {
      reject(new Error("Unable to read image file."));
    };

    reader.readAsDataURL(file);
  });
};


const fetchImageAsDataURL = async (url) => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to fetch Grad-CAM image.");
  }

  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onloadend = () => {
      resolve(reader.result);
    };

    reader.onerror = () => {
      reject(new Error("Unable to convert Grad-CAM image."));
    };

    reader.readAsDataURL(blob);
  });
};


const getImageDimensions = (dataUrl) => {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };

    img.onerror = () => {
      reject(new Error("Unable to read image dimensions."));
    };

    img.src = dataUrl;
  });
};


/* =========================================================
   MAIN APP
   ========================================================= */

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [patientDetails, setPatientDetails] = useState(null);

  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const [result, setResult] = useState(null);

  const [isLoading, setIsLoading] = useState(false);

  const [isDownloading, setIsDownloading] = useState(false);

  const [error, setError] = useState(null);


  /* =======================================================
     LOGIN
     ======================================================= */

  if (!isLoggedIn) {
    return (
      <div className="login-page">

        <div className="login-card">

          <div className="logo-icon">
            G
          </div>

          <h1>
            GlucoVision
          </h1>

          <p>
            AI-Powered Diabetic Retinopathy Screening
          </p>

          <h2>
            Login
          </h2>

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

          <small>
            Demo login — any username and password will work
          </small>

        </div>

      </div>
    );
  }


  /* =======================================================
     IMAGE SELECTION
     ======================================================= */

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setSelectedFile(file);

    setSelectedImage(
      URL.createObjectURL(file)
    );

    setResult(null);
    setError(null);
  };


  /* =======================================================
     AI ANALYSIS
     ======================================================= */

  const handleAnalyze = async () => {
    if (!selectedFile) {
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();

    formData.append(
      "file",
      selectedFile
    );

    try {
      const response = await fetch(
        "/api/predict",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();


      /* IMAGE REJECTED */

      if (data.status === "rejected") {
        setError(
          data.reason ||
          "The image was rejected."
        );

        return;
      }


      /* BACKEND ERROR */

      if (!response.ok) {
        throw new Error(
          data.detail ||
          "Prediction failed."
        );
      }


      /* SUCCESS */

      setResult(data);

    } catch (err) {

      setError(
        err.message ||
        "Unable to connect to the prediction server."
      );

    } finally {

      setIsLoading(false);

    }
  };


  /* =======================================================
     DOWNLOAD PDF REPORT
     ======================================================= */

  const handleDownloadResult = async () => {
    if (!result || !selectedFile) {
      return;
    }

    setIsDownloading(true);
    setError(null);

    try {

      /* =================================================
         CREATE PDF
         ================================================= */

      const pdf = new jsPDF(
        "p",
        "mm",
        "a4"
      );

      const pageWidth =
        pdf.internal.pageSize.getWidth();

      const pageHeight =
        pdf.internal.pageSize.getHeight();

      const margin = 18;

      const contentWidth =
        pageWidth - margin * 2;


      /* =================================================
         PAGE 1
         HEADER
         ================================================= */

      pdf.setFillColor(
        33,
        97,
        245
      );

      pdf.rect(
        0,
        0,
        pageWidth,
        35,
        "F"
      );

      pdf.setTextColor(
        255,
        255,
        255
      );

      pdf.setFont(
        "helvetica",
        "bold"
      );

      pdf.setFontSize(24);

      pdf.text(
        "GlucoVision",
        margin,
        16
      );

      pdf.setFont(
        "helvetica",
        "normal"
      );

      pdf.setFontSize(10);

      pdf.text(
        "AI-Assisted Diabetic Retinopathy Screening Report",
        margin,
        24
      );


      /* =================================================
         PATIENT INFORMATION
         ================================================= */

      let y = 48;

      pdf.setTextColor(
        16,
        42,
        86
      );

      pdf.setFont(
        "helvetica",
        "bold"
      );

      pdf.setFontSize(16);

      pdf.text(
        "Patient Information",
        margin,
        y
      );

      y += 9;

      pdf.setFont(
        "helvetica",
        "normal"
      );

      pdf.setFontSize(11);

      pdf.text(
        `Name: ${patientDetails?.name || "N/A"}`,
        margin,
        y
      );

      pdf.text(
        `Age: ${patientDetails?.age || "N/A"}`,
        margin + 65,
        y
      );

      pdf.text(
        `Sex: ${patientDetails?.sex || "N/A"}`,
        margin + 110,
        y
      );


      /* =================================================
         SCREENING RESULT
         ================================================= */

      y += 18;

      pdf.setFont(
        "helvetica",
        "bold"
      );

      pdf.setFontSize(16);

      pdf.text(
        "Screening Result",
        margin,
        y
      );

      y += 10;

      pdf.setFontSize(13);

      pdf.text(
        `Prediction: ${result.prediction}`,
        margin,
        y
      );

      y += 8;

      pdf.text(
        `Confidence: ${Number(
          result.confidence
        ).toFixed(2)}%`,
        margin,
        y
      );


      /* =================================================
         CLASS PROBABILITIES
         ================================================= */

      y += 15;

      pdf.setFont(
        "helvetica",
        "bold"
      );

      pdf.setFontSize(15);

      pdf.text(
        "Class Probabilities",
        margin,
        y
      );

      y += 9;

      pdf.setFont(
        "helvetica",
        "normal"
      );

      pdf.setFontSize(10);

      Object.entries(
        result.probabilities || {}
      ).forEach(
        ([className, probability]) => {

          pdf.text(
            className,
            margin,
            y
          );

          pdf.text(
            `${Number(
              probability
            ).toFixed(2)}%`,
            pageWidth - margin - 20,
            y
          );

          y += 7;

        }
      );


      /* =================================================
         RETINAL IMAGE
         ================================================= */

      y += 8;

      pdf.setFont(
        "helvetica",
        "bold"
      );

      pdf.setFontSize(15);

      pdf.text(
        "Retinal Image",
        margin,
        y
      );

      y += 7;


      try {

        /* Read the ORIGINAL uploaded file */

        const retinalData =
          await fileToDataURL(
            selectedFile
          );

        const retinalDimensions =
          await getImageDimensions(
            retinalData
          );


        /* Determine image type */

        const retinalFormat =
          selectedFile.type === "image/png"
            ? "PNG"
            : "JPEG";


        /* Fit image inside PDF */

        const maxWidth =
          contentWidth;

        const maxHeight =
          65;

        let retinalWidth =
          maxWidth;

        let retinalHeight =
          (
            retinalDimensions.height /
            retinalDimensions.width
          ) *
          retinalWidth;


        if (
          retinalHeight >
          maxHeight
        ) {

          retinalHeight =
            maxHeight;

          retinalWidth =
            (
              retinalDimensions.width /
              retinalDimensions.height
            ) *
            retinalHeight;
        }


        const retinalX =
          (
            pageWidth -
            retinalWidth
          ) / 2;


        pdf.addImage(
          retinalData,
          retinalFormat,
          retinalX,
          y,
          retinalWidth,
          retinalHeight
        );


        y +=
          retinalHeight +
          12;


      } catch (retinalError) {

        console.error(
          "Retinal image PDF error:",
          retinalError
        );

      }


      /* =================================================
         NEW PAGE FOR GRAD-CAM
         ================================================= */

      pdf.addPage();

      y = 25;


      /* =================================================
         GRAD-CAM HEADER
         ================================================= */

      pdf.setTextColor(
        16,
        42,
        86
      );

      pdf.setFont(
        "helvetica",
        "bold"
      );

      pdf.setFontSize(20);

      pdf.text(
        "Grad-CAM Explanation",
        margin,
        y
      );

      y += 10;


      pdf.setFont(
        "helvetica",
        "normal"
      );

      pdf.setFontSize(10);

      const explanation =
        "Highlighted regions indicate areas of the retinal image that contributed most strongly to the model's prediction.";

      const explanationLines =
        pdf.splitTextToSize(
          explanation,
          contentWidth
        );

      pdf.text(
        explanationLines,
        margin,
        y
      );

      y +=
        explanationLines.length *
        5 +
        12;


      /* =================================================
         GRAD-CAM IMAGE
         ================================================= */

      if (result.heatmap_path) {

        try {

          /*
           * IMPORTANT:
           * Use the Vite /api proxy instead of directly
           * accessing 127.0.0.1:8000.
           */

          const heatmapUrl =
            `/api${result.heatmap_path}`;


          /* Fetch image */

          const heatmapData =
            await fetchImageAsDataURL(
              heatmapUrl
            );


          /* Get dimensions */

          const heatmapDimensions =
            await getImageDimensions(
              heatmapData
            );


          /* Fit Grad-CAM image */

          const maxWidth =
            contentWidth;

          const maxHeight =
            105;

          let heatmapWidth =
            maxWidth;

          let heatmapHeight =
            (
              heatmapDimensions.height /
              heatmapDimensions.width
            ) *
            heatmapWidth;


          if (
            heatmapHeight >
            maxHeight
          ) {

            heatmapHeight =
              maxHeight;

            heatmapWidth =
              (
                heatmapDimensions.width /
                heatmapDimensions.height
              ) *
              heatmapHeight;

          }


          const heatmapX =
            (
              pageWidth -
              heatmapWidth
            ) / 2;


          /* Add Grad-CAM */

          pdf.addImage(
            heatmapData,
            "JPEG",
            heatmapX,
            y,
            heatmapWidth,
            heatmapHeight
          );


          y +=
            heatmapHeight +
            15;


        } catch (heatmapError) {

          console.error(
            "Grad-CAM PDF error:",
            heatmapError
          );

          pdf.setFont(
            "helvetica",
            "normal"
          );

          pdf.setFontSize(10);

          pdf.text(
            "Grad-CAM image could not be embedded in the report.",
            margin,
            y
          );

          y += 10;

        }

      }


      /* =================================================
         MEDICAL DISCLAIMER
         ================================================= */

      if (
        y >
        pageHeight - 55
      ) {

        pdf.addPage();

        y = 25;

      }


      pdf.setFillColor(
        245,
        249,
        253
      );

      pdf.roundedRect(
        margin,
        y,
        contentWidth,
        32,
        3,
        3,
        "F"
      );


      pdf.setTextColor(
        16,
        42,
        86
      );

      pdf.setFont(
        "helvetica",
        "bold"
      );

      pdf.setFontSize(10);

      pdf.text(
        "Medical Notice",
        margin + 5,
        y + 9
      );


      pdf.setFont(
        "helvetica",
        "normal"
      );

      const disclaimer =
        "This is an AI-assisted screening result and is not a medical diagnosis. Clinical evaluation by a qualified eye-care professional is recommended.";

      const disclaimerLines =
        pdf.splitTextToSize(
          disclaimer,
          contentWidth - 10
        );


      pdf.text(
        disclaimerLines,
        margin + 5,
        y + 17
      );


      /* =================================================
         FOOTER
         ================================================= */

      pdf.setFont(
        "helvetica",
        "normal"
      );

      pdf.setFontSize(8);

      pdf.setTextColor(
        108,
        130,
        163
      );

      pdf.text(
        "GlucoVision • AI-assisted screening prototype",
        margin,
        pageHeight - 10
      );


      /* =================================================
         SAVE PDF
         ================================================= */

      const patientName =
        patientDetails?.name ||
        "screening";


      const safePatientName =
        patientName
          .replace(
            /[^a-z0-9]/gi,
            "_"
          );


      pdf.save(
        `GlucoVision-${safePatientName}-screening-report.pdf`
      );


    } catch (error) {

      console.error(
        "PDF generation failed:",
        error
      );

      setError(
        "Unable to generate the PDF report. Please try again."
      );

    } finally {

      setIsDownloading(false);

    }
  };


  /* =======================================================
     NEW SCREENING
     ======================================================= */

  const handleNewScreening = () => {

    setPatientDetails(null);

    setSelectedImage(null);

    setSelectedFile(null);

    setResult(null);

    setError(null);

  };


  /* =======================================================
     PATIENT DETAILS PAGE
     ======================================================= */

  if (!patientDetails) {

    return (
      <div className="patient-page">

        <div className="patient-card">

          <h1>
            Patient Details
          </h1>

          <p>
            Please enter the patient's basic information
            before screening.
          </p>

          <form
            onSubmit={(event) => {

              event.preventDefault();

              const formData =
                new FormData(
                  event.target
                );

              setPatientDetails({

                name:
                  formData.get(
                    "name"
                  ),

                age:
                  formData.get(
                    "age"
                  ),

                sex:
                  formData.get(
                    "sex"
                  ),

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

            <select
              name="sex"
              defaultValue=""
              required
            >

              <option
                value=""
                disabled
              >
                Select Sex
              </option>

              <option value="Male">
                Male
              </option>

              <option value="Female">
                Female
              </option>

              <option value="Other">
                Other
              </option>

            </select>

            <button
              type="submit"
            >
              Continue to Screening
            </button>

          </form>

        </div>

      </div>
    );
  }


  /* =======================================================
     MAIN SCREENING PAGE
     ======================================================= */

  return (
    <div className="app">

      {/* =================================================
          HEADER
          ================================================= */}

      <header className="header">

        <div className="logo">

          <div className="logo-icon">
            G
          </div>

          <div>

            <h1>
              GlucoVision
            </h1>

            <p>
              AI-Powered Diabetic Retinopathy Screening
            </p>

          </div>

        </div>


        {/* =================================================
            SCREENING PROGRESS
            ================================================= */}

        <div className="screening-steps">

          <div className="step completed">

            <span>
              1
            </span>

            <p>
              Patient Details
            </p>

          </div>


          <div className="step-line"></div>


          <div
            className={
              result
                ? "step completed"
                : "step active"
            }
          >

            <span>
              2
            </span>

            <p>
              Screening
            </p>

          </div>


          <div className="step-line"></div>


          <div
            className={
              result
                ? "step active"
                : "step"
            }
          >

            <span>
              3
            </span>

            <p>
              AI Result
            </p>

          </div>

        </div>

      </header>


      {/* =================================================
          MAIN CONTENT
          ================================================= */}

      <main className="main-content">

        {/* HERO */}

        <section className="hero">

          <h2>
            Diabetic Retinopathy Screening
          </h2>

          <p>
            Upload a retinal image and let GlucoVision
            analyze it using artificial intelligence.
          </p>

        </section>


        {/* =================================================
            UPLOAD CARD
            ================================================= */}

        <section className="upload-card">

          {/* PATIENT SUMMARY */}

          <div className="patient-summary">

            <h3>
              Patient Information
            </h3>

            <div className="patient-summary-details">

              <div>

                <span>
                  Name
                </span>

                <strong>
                  {patientDetails.name}
                </strong>

              </div>


              <div>

                <span>
                  Age
                </span>

                <strong>
                  {patientDetails.age}
                </strong>

              </div>


              <div>

                <span>
                  Sex
                </span>

                <strong>
                  {patientDetails.sex}
                </strong>

              </div>

            </div>

          </div>


          {/* UPLOAD TITLE */}

          <h3>
            Upload Retinal Image
          </h3>


          {/* UPLOAD AREA */}

          <label className="upload-area">

            {selectedImage ? (

              <img
                src={selectedImage}
                alt="Selected retinal image"
                className="preview-image"
              />

            ) : (

              <>

                <div className="upload-icon">
                  ↑
                </div>

                <h4>
                  Choose a retinal image
                </h4>

                <p>
                  PNG, JPG or JPEG
                </p>

              </>

            )}


            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={handleImageChange}
              hidden
            />

          </label>


          {/* ANALYZE BUTTON */}

          {selectedImage && (

            <button
              className="analyze-button"
              onClick={handleAnalyze}
              disabled={isLoading}
            >

              {isLoading
                ? "Analyzing..."
                : "Analyze Image"}

            </button>

          )}


          {/* ERROR */}

          {error && (

            <p className="error-message">
              {error}
            </p>

          )}


          {/* =================================================
              RESULTS
              ================================================= */}

          {result && (

            <section className="results-card">

              <h3>
                Analysis Result
              </h3>


              <h4>
                {result.prediction}
              </h4>


              <p>
                Confidence:{" "}
                {Number(
                  result.confidence
                ).toFixed(2)}
                %
              </p>


              {/* =================================================
                  PROBABILITIES
                  ================================================= */}

              <h4>
                Class Probabilities
              </h4>


              <ul>

                {Object.entries(
                  result.probabilities || {}
                ).map(
                  (
                    [
                      className,
                      probability,
                    ]
                  ) => (

                    <li
                      key={className}
                    >

                      <span>
                        {className}
                      </span>

                      <span>
                        {Number(
                          probability
                        ).toFixed(2)}
                        %
                      </span>

                    </li>

                  )
                )}

              </ul>


              {/* =================================================
                  GRAD-CAM
                  ================================================= */}

              {result.heatmap_path && (

                <div className="heatmap-section">

                  <h4>
                    Grad-CAM Explanation
                  </h4>

                  <p>
                    Highlighted regions indicate areas
                    of the retinal image that contributed
                    most strongly to the model's prediction.
                  </p>


                  <img
                    src={
                      `http://127.0.0.1:8000${result.heatmap_path}`
                    }
                    alt="Grad-CAM heatmap showing regions that influenced the prediction"
                    className="heatmap-image"
                  />

                </div>

              )}


              {/* =================================================
                  DOWNLOAD
                  ================================================= */}

              <button
                className="download-button"
                onClick={
                  handleDownloadResult
                }
                disabled={isDownloading}
              >

                {isDownloading
                  ? "Generating PDF..."
                  : "Download Screening Result"}

              </button>


              {/* =================================================
                  NEW SCREENING
                  ================================================= */}

              <button
                className="new-screening-button"
                onClick={
                  handleNewScreening
                }
              >
                New Screening
              </button>

            </section>

          )}

        </section>


        {/* =================================================
            INFORMATION CARDS
            ================================================= */}

        <section className="info-section">

          <div className="info-card">

            <h3>
              AI Screening
            </h3>

            <p>
              Our AI model analyzes the retinal image
              and estimates the severity of diabetic
              retinopathy.
            </p>

          </div>


          <div className="info-card">

            <h3>
              Explainable AI
            </h3>

            <p>
              Grad-CAM highlights the retinal regions
              that influenced the model's prediction.
            </p>

          </div>


          <div className="info-card">

            <h3>
              Accessible
            </h3>

            <p>
              Designed with simple workflows suitable
              for healthcare screening in rural settings.
            </p>

          </div>

        </section>

      </main>


      {/* =================================================
          FOOTER
          ================================================= */}

      <footer className="footer">

        <p>
          GlucoVision • AI-assisted screening prototype
        </p>

        <p className="disclaimer">
          This is an AI-assisted screening result and
          is not a medical diagnosis. Clinical evaluation
          by a qualified eye-care professional is recommended.
        </p>

      </footer>

    </div>
  );
}

export default App;