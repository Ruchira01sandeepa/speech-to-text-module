import React, { useRef, useEffect, useState } from "react";
import {
  Camera,
  Upload,
  Play,
  Loader,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

const SinhalaSignDetector = () => {
  // Camera-related states
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraPrediction, setCameraPrediction] = useState("");
  const [lastCameraLabel, setLastCameraLabel] = useState("");

  // Image upload states
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadPrediction, setUploadPrediction] = useState("");
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadAudio, setUploadAudio] = useState(null);

  // General states
  const [activeTab, setActiveTab] = useState("upload");
  const [serverStatus, setServerStatus] = useState("checking");

  // Check server health on component mount
  useEffect(() => {
    checkServerHealth();
  }, []);

  const checkServerHealth = async () => {
    try {
      const response = await fetch("http://localhost:5000/health");
      if (response.ok) {
        setServerStatus("online");
      } else {
        setServerStatus("offline");
      }
    } catch (error) {
      setServerStatus("offline");
    }
  };

  // Camera functionality
  useEffect(() => {
    let interval;
    if (cameraActive) {
      startCamera();
      interval = setInterval(() => captureAndSend(), 2000);
    } else {
      stopCamera();
    }
    return () => {
      if (interval) clearInterval(interval);
      stopCamera();
    };
  }, [cameraActive]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      alert("Unable to access camera. Please check permissions.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach((track) => track.stop());
    }
  };

  const captureAndSend = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.8)
    );
    const formData = new FormData();
    formData.append("file", blob, "frame.jpg");

    try {
      const res = await fetch("http://localhost:5000/predict_camera", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.error) {
        console.error("Prediction error:", data.error);
        return;
      }

      setCameraPrediction(data.label_si);

      // Play audio if new label detected
      if (data.audio && data.label_si !== lastCameraLabel) {
        const audio = new Audio(data: audio / mp3; base64, ${ data.audio });
        audio.play().catch((e) => console.warn("Autoplay blocked:", e));
        setLastCameraLabel(data.label_si);
      }
    } catch (err) {
      console.error("Camera prediction error:", err);
    }
  };

  // Image upload functionality
  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadedImage(e.target.result);
      predictUploadedImage(file);
    };
    reader.readAsDataURL(file);
  };

  const predictUploadedImage = async (file) => {
    setUploadLoading(true);
    setUploadPrediction("");
    setUploadAudio(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://localhost:5000/predict_image", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.error) {
        alert(Error: ${ data.error });
        return;
      }

      setUploadPrediction(data.label_si);

      if (data.audio) {
        setUploadAudio(data.audio);
        // Auto-play the audio
        const audio = new Audio(data: audio / mp3; base64, ${ data.audio });
        audio.play().catch((e) => console.warn("Autoplay blocked:", e));
      }
    } catch (error) {
      console.error("Upload prediction error:", error);
      alert("Error processing image. Please try again.");
    } finally {
      setUploadLoading(false);
    }
  };

  const playAudio = () => {
    if (uploadAudio) {
      const audio = new Audio(data: audio / mp3; base64, ${ uploadAudio });
      audio.play();
    }
  };

  const ServerStatusIndicator = () => (
    <div className="flex items-center gap-2 mb-4">
      {serverStatus === "checking" && (
        <>
          <Loader className="w-4 h-4 animate-spin text-yellow-500" />
          <span className="text-sm text-yellow-600">Checking server...</span>
        </>
      )}
      {serverStatus === "online" && (
        <>
          <CheckCircle className="w-4 h-4 text-green-500" />
          <span className="text-sm text-green-600">Server connected</span>
        </>
      )}
      {serverStatus === "offline" && (
        <>
          <AlertCircle className="w-4 h-4 text-red-500" />
          <span className="text-sm text-red-600">Server offline</span>
        </>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          සිංහල සංඥා භාෂාව හඳුනාගැනීම
        </h1>
        <p className="text-lg text-gray-600">
          Sinhala Sign Language Recognition
        </p>
        <ServerStatusIndicator />
      </div>

      {/* Tab Navigation */}
      <div className="flex justify-center mb-6">
        <div className="bg-gray-100 rounded-lg p-1 flex">
          <button
            onClick={() => setActiveTab("upload")}
            className={`px-6 py-2 rounded-md flex items-center gap-2 transition-colors ${activeTab === "upload"
                ? "bg-blue-600 text-white"
                : "text-gray-600 hover:text-gray-800"
              }`}
          >
            <Upload className="w-4 h-4" />
            Upload Image
          </button>
          <button
            onClick={() => setActiveTab("camera")}
            className={`px-6 py-2 rounded-md flex items-center gap-2 transition-colors ${activeTab === "camera"
                ? "bg-blue-600 text-white"
                : "text-gray-600 hover:text-gray-800"
              }`}
          >
            <Camera className="w-4 h-4" />
            Real-time Camera
          </button>
        </div>
      </div>

      {/* Upload Tab */}
      {activeTab === "upload" && (
        <div className="space-y-6">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              id="imageInput"
              disabled={serverStatus === "offline"}
            />
            <label
              htmlFor="imageInput"
              className={`cursor-pointer ${serverStatus === "offline"
                  ? "opacity-50 cursor-not-allowed"
                  : ""
                }`}
            >
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg text-gray-600">
                Click to upload a sign language image
              </p>
              <p className="text-sm text-gray-400 mt-2">PNG, JPG up to 10MB</p>
            </label>
          </div>

          {uploadedImage && (
            <div className="grid md:grid-cols-2 gap-6">
              {/* Uploaded Image */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-3">Uploaded Image</h3>
                <img
                  src={uploadedImage}
                  alt="Uploaded sign"
                  className="w-full h-64 object-contain rounded-lg border"
                />
              </div>

              {/* Prediction Results */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold mb-3">Prediction</h3>
                {uploadLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <Loader className="w-8 h-8 animate-spin text-blue-600" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {uploadPrediction && (
                      <>
                        <div className="bg-white rounded-lg p-4 border">
                          <p className="text-2xl font-bold text-blue-700 mb-2">
                            {uploadPrediction}
                          </p>
                        </div>
                        {uploadAudio && (
                          <button
                            onClick={playAudio}
                            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                          >
                            <Play className="w-4 h-4" />
                            Play Audio
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Camera Tab */}
      {activeTab === "camera" && (
        <div className="space-y-6">
          <div className="text-center">
            <button
              onClick={() => setCameraActive(!cameraActive)}
              disabled={serverStatus === "offline"}
              className={`px-6 py-3 rounded-lg text-white font-semibold transition-colors ${serverStatus === "offline"
                  ? "bg-gray-400 cursor-not-allowed"
                  : cameraActive
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
            >
              <Camera className="w-5 h-5 inline mr-2" />
              {cameraActive ? "Stop Camera" : "Start Camera"}
            </button>
          </div>

          {cameraActive && (
            <>
              <div className="flex justify-center">
                <div className="relative">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="rounded-lg shadow-lg max-w-full h-auto"
                    style={{ display: cameraActive ? "block" : "none" }}
                  />
                  <canvas ref={canvasRef} className="hidden" />
                </div>
              </div>

              {cameraPrediction && (
                <div className="text-center">
                  <div className="inline-block bg-blue-50 rounded-lg p-6 border-2 border-blue-200">
                    <h2 className="text-2xl font-bold text-blue-700 mb-2">
                      {cameraPrediction}
                    </h2>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SinhalaSignDetector;