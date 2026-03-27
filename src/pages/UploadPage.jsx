import React, { useState, useRef, useEffect, useCallback } from "react";
import imageCompression from "browser-image-compression";
import { supabase } from "../supabase";
import { db } from "../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useParams, useNavigate } from "react-router-dom";
import { FaCamera, FaArrowLeft, FaCheckCircle, FaTimes, FaCloudUploadAlt } from "react-icons/fa";

const MAX_DOC_SIZE_KB = 500;
const MAX_PHOTO_SIZE_KB = 300;

const UploadPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [guestData, setGuestData] = useState(null);
  // Using an object for files to avoid using eval()
  const [files, setFiles] = useState({
    aadhaar: null,
    pan: null,
    license: null,
    photo: null
  });
  
  const [uploading, setUploading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const fetchGuestInfo = useCallback(async () => {
    if (!id) return;
    try {
      const docRef = doc(db, "guestForms", id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setGuestData(docSnap.data());
      }
    } catch (err) {
      console.error("Error fetching guest:", err);
    }
  }, [id]);

  useEffect(() => {
    fetchGuestInfo();
  }, [fetchGuestInfo]);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const handleFileChange = async (file, type) => {
    if (!file) return;
    const maxSize = type === "photo" ? MAX_PHOTO_SIZE_KB : MAX_DOC_SIZE_KB;
    try {
      const options = { 
        maxSizeMB: maxSize / 1024, 
        maxWidthOrHeight: 1280, 
        useWebWorker: true 
      };
      const compressedFile = await imageCompression(file, options);
      
      setFiles(prev => ({ ...prev, [type]: compressedFile }));
    } catch (err) {
      console.error("Compression error:", err);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "user" } 
      });
      streamRef.current = stream;
      setShowCamera(true);
      // Ensure video element is ready
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 100);
    } catch (err) {
      console.log(err);
      alert("Camera access denied or not available.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext("2d").drawImage(videoRef.current, 0, 0);
    
    canvas.toBlob(async (blob) => {
      const file = new File([blob], `guest_photo_${id}.jpg`, { type: "image/jpeg" });
      await handleFileChange(file, "photo");
      stopCamera();
    }, "image/jpeg", 0.9);
  };

  const uploadFileToSupabase = async (file, folder) => {
    const fileName = `${Date.now()}_${file.name}`;
    const filePath = `guests/${id}/${folder}/${fileName}`;
    const { error } = await supabase.storage.from("document").upload(filePath, file);
    if (error) throw error;
    const { data } = supabase.storage.from("document").getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleUpload = async () => {
    if (!id) return alert("Guest ID missing");
    if (!files.aadhaar && !files.pan && !files.license && !files.photo) {
      return alert("Select at least one document");
    }

    setUploading(true);
    try {
      const updates = {
        aadhaarPath: files.aadhaar ? await uploadFileToSupabase(files.aadhaar, "aadhaar") : guestData?.aadhaarPath || "",
        panPath: files.pan ? await uploadFileToSupabase(files.pan, "pan") : guestData?.panPath || "",
        licensePath: files.license ? await uploadFileToSupabase(files.license, "license") : guestData?.licensePath || "",
        photoPath: files.photo ? await uploadFileToSupabase(files.photo, "photo") : guestData?.photoPath || "",
        documentsUploaded: true,
        updatedAt: new Date(),
      };

      await updateDoc(doc(db, "guestForms", id), updates);
      alert("Documents attached successfully!");
      navigate("/verify"); 
    } catch (err) {
      alert("Upload Failed: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-container">
      <div className="upload-card">
        <div className="step-bar">
          <div className="step-item completed"><FaCheckCircle /></div>
          <div className="step-line active"></div>
          <div className="step-item active">2</div>
          <div className="step-line"></div>
          <div className="step-item">3</div>
        </div>

        <h2 className="title">Identity Verification</h2>
        
        {guestData && (
          <div className="guest-info">
            Registering: <span>{guestData.names?.[0]}</span>
          </div>
        )}

        <div className="upload-grid">
          {["aadhaar", "pan", "license", "photo"].map((type) => {
            const isSelected = !!files[type];
            return (
              <div className={`upload-box ${isSelected ? 'selected' : ''}`} key={type}>
                <div className="box-header">
                  <label>{type.toUpperCase()}</label>
                  {isSelected && <span className="status-badge">Ready</span>}
                </div>
                
                <div className="input-group">
                  <div className="file-input-wrapper">
                    <FaCloudUploadAlt className="upload-icon" />
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="file-input"
                      onChange={(e) => handleFileChange(e.target.files[0], type)} 
                    />
                    <span className="file-label">
                      {files[type]?.name || "Select document..."}
                    </span>
                  </div>
                  {type === "photo" && (
                    <button className="camera-btn" onClick={startCamera}>
                      <FaCamera />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {showCamera && (
          <div className="camera-overlay">
            <div className="camera-window">
              <video ref={videoRef} autoPlay playsInline muted />
              <div className="camera-controls">
                <button onClick={capturePhoto} className="btn-capture">Capture Photo</button>
                <button onClick={stopCamera} className="btn-cancel"><FaTimes /> Close</button>
              </div>
            </div>
          </div>
        )}

        <div className="action-footer">
          <button onClick={() => navigate(-1)} className="btn-back">
            <FaArrowLeft /> Back
          </button>
          <button className="btn-submit" onClick={handleUpload} disabled={uploading}>
            {uploading ? <div className="spinner"></div> : <>Submit Documents <FaCheckCircle /></>}
          </button>
        </div>
      </div>

      <style>{`
        .upload-container {
          min-height: 100vh; width: 100vw; background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
          display: flex; justify-content: center; align-items: center; padding: 20px;
          box-sizing: border-box; font-family: 'Inter', sans-serif;
        }

        .upload-card {
          background: #ffffff; width: 100%; max-width: 550px; border-radius: 32px;
          padding: 40px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.05); border: 1px solid #ffffff;
        }

        .title { color: #1e293b; text-align: center; margin-bottom: 8px; font-size: 28px; font-weight: 800; letter-spacing: -1px; }
        .guest-info { text-align: center; color: #64748b; margin-bottom: 30px; font-size: 14px; }
        .guest-info span { color: #4f46e5; font-weight: 700; }

        .step-bar { display: flex; align-items: center; justify-content: center; margin-bottom: 30px; }
        .step-item { width: 32px; height: 32px; border-radius: 10px; background: #f1f5f9; color: #94a3b8; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 13px; }
        .step-item.active { background: #4f46e5; color: white; }
        .step-item.completed { background: #10b981; color: white; }
        .step-line { height: 3px; width: 40px; background: #f1f5f9; margin: 0 10px; }
        .step-line.active { background: #10b981; }

        .upload-grid { display: flex; flex-direction: column; gap: 15px; }
        .upload-box { background: #f8fafc; padding: 18px; border-radius: 18px; border: 2px solid #f1f5f9; transition: all 0.2s; }
        .upload-box.selected { border-color: #10b981; background: #f0fdf4; }
        
        .box-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
        .box-header label { color: #64748b; font-size: 10px; font-weight: 800; letter-spacing: 1px; }
        .status-badge { font-size: 9px; background: #10b981; color: white; padding: 2px 8px; border-radius: 10px; font-weight: 700; }

        .input-group { display: flex; gap: 10px; align-items: center; }
        .file-input-wrapper { position: relative; flex: 1; height: 48px; background: #ffffff; border: 1px dashed #cbd5e1; border-radius: 10px; display: flex; align-items: center; padding: 0 12px; overflow: hidden; }
        .file-input { position: absolute; left: 0; top: 0; opacity: 0; width: 100%; height: 100%; cursor: pointer; }
        .file-label { color: #64748b; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        .camera-btn { background: #4f46e5; border: none; color: white; width: 48px; height: 48px; border-radius: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 18px; transition: 0.2s; }
        .camera-btn:hover { background: #4338ca; }

        .camera-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15, 23, 42, 0.95); z-index: 1000; display: flex; justify-content: center; align-items: center; padding: 20px; backdrop-filter: blur(4px); }
        .camera-window { background: #ffffff; border-radius: 24px; overflow: hidden; width: 100%; max-width: 480px; }
        .camera-window video { width: 100%; display: block; background: #000; }
        .camera-controls { padding: 20px; display: flex; gap: 12px; }
        .btn-capture { flex: 2; background: #10b981; color: white; border: none; padding: 14px; border-radius: 12px; font-weight: 700; cursor: pointer; }
        .btn-cancel { flex: 1; background: #fee2e2; color: #ef4444; border: none; padding: 14px; border-radius: 12px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 5px; }

        .action-footer { margin-top: 30px; display: flex; gap: 12px; }
        .btn-back { flex: 1; background: #ffffff; color: #64748b; border: 1px solid #e2e8f0; padding: 14px; border-radius: 12px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; }
        .btn-submit { flex: 2; background: #10b981; color: white; border: none; padding: 14px; border-radius: 12px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; }
        .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }

        .spinner { border: 2px solid rgba(255,255,255,0.3); border-top: 2px solid white; border-radius: 50%; width: 16px; height: 16px; animation: spin 0.8s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }

        @media (max-width: 480px) {
          .upload-card { padding: 25px 20px; }
          .action-footer { flex-direction: column-reverse; }
        }
      `}</style>
    </div>
  );
};

export default UploadPage;