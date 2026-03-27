import React, { useState, useRef, useEffect } from "react";
import { collection, addDoc, query, where, getDocs, orderBy, limit } from "firebase/firestore";
import { db, auth } from "../firebase";
import { supabase } from "../supabase";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { FaArrowLeft, FaCamera, FaUpload, FaCheckCircle, FaUserAlt, FaCalendarDay, FaEnvelope, FaClock } from "react-icons/fa";

const EmployeeFinalDayOut = () => {
  const [formData, setFormData] = useState({ 
    name: "", 
    email: "", 
    date: "", 
    inTime: "--:--", 
    outTime: "" 
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const now = new Date();
        const todayStr = now.toISOString().split('T')[0];
        const currentTime = now.toTimeString().slice(0, 5);

        let initialName = user.displayName || ""; 
        let fetchedInTime = currentTime;

        try {
          const userQ = query(collection(db, "users"), where("uid", "==", user.uid));
          const userSnap = await getDocs(userQ);
          if (!userSnap.empty) {
            initialName = userSnap.docs[0].data().name || initialName;
          }

          const sessionQ = query(
            collection(db, "employeeSessions"),
            where("uid", "==", user.uid),
            where("loginDate", "==", todayStr),
            orderBy("timestamp", "desc"),
            limit(1)
          );
          const sessionSnap = await getDocs(sessionQ);
          if (!sessionSnap.empty) {
            fetchedInTime = sessionSnap.docs[0].data().loginTime;
          }
        } catch (err) {
          console.error("Fetch Error:", err);
        }

        setFormData({
          name: initialName,
          email: user.email,
          date: todayStr,
          inTime: fetchedInTime,
          outTime: currentTime
        });
      } else {
        navigate("/login");
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleCameraClick = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        setCameraActive(true);
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: "environment" } 
        });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) {
        console.log(err);
        setCameraActive(false);
        fileInputRef.current.click(); 
      }
    } else {
      fileInputRef.current.click();
    }
  };

  const capturePhoto = () => {
    const context = canvasRef.current.getContext("2d");
    context.drawImage(videoRef.current, 0, 0, 400, 300);
    if (videoRef.current.srcObject) videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    setCameraActive(false);
    canvasRef.current.toBlob((blob) => {
      const capturedFile = new File([blob], "register_snap.jpg", { type: "image/jpeg" });
      setFile(capturedFile);
      setPreview(URL.createObjectURL(blob));
    }, "image/jpeg");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) return alert("Please enter your name.");
    if (!file) return alert("Please attach the register photo.");

    setLoading(true);
    try {
      const fileName = `employee_outs/${Date.now()}_register.jpg`;
      const { error: uploadError } = await supabase.storage.from('document').upload(fileName, file);
      if (uploadError) throw new Error(uploadError.message);
      const { data: urlData } = supabase.storage.from('document').getPublicUrl(fileName);
      
      await addDoc(collection(db, "employeeFinalDay"), {
        ...formData,
        registerPhoto: urlData.publicUrl,
        submittedAt: new Date().toISOString()
      });

      alert("Shift Log Submitted Successfully!");
      navigate("/user-dashboard");
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="form-card">
        <header className="header">
          <button type="button" onClick={() => navigate(-1)} className="back-btn">
            <FaArrowLeft />
          </button>
          <h2>Shift End Report</h2>
        </header>
        
        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <div className="auto-label"><FaEnvelope /> Verified Email</div>
            <input value={formData.email} readOnly className="readonly-input" />
          </div>

          <div className="field-group">
            <div className="auto-label highlight-label"><FaUserAlt /> Confirm Name</div>
            <input 
              name="name" 
              value={formData.name} 
              onChange={handleChange} 
              placeholder="Enter full name..." 
              className="editable-input"
              required 
            />
          </div>

          <div className="field-group">
            <div className="auto-label"><FaCalendarDay /> Shift Date</div>
            <input value={formData.date} readOnly className="readonly-input" />
          </div>

          <div className="time-grid">
            <div className="field-group">
              <div className="auto-label"><FaClock /> In-Time</div>
              <input value={formData.inTime} readOnly className="readonly-input" />
            </div>
            <div className="field-group">
              <div className="auto-label highlight-label"><FaClock /> Out-Time</div>
              <input type="time" name="outTime" value={formData.outTime} onChange={handleChange} className="editable-input" required />
            </div>
          </div>

          <div className="camera-section">
            <div className="auto-label">Register Verification</div>
            <div className="action-grid">
              <button type="button" onClick={handleCameraClick} className="action-btn"><FaCamera /> Camera</button>
              <button type="button" onClick={() => fileInputRef.current.click()} className="action-btn"><FaUpload /> Upload</button>
            </div>
            
            <div className={`camera-box ${cameraActive ? 'active' : ''}`}>
              <input type="file" accept="image/*" ref={fileInputRef} onChange={(e) => {
                const selected = e.target.files[0];
                if(selected) { setFile(selected); setPreview(URL.createObjectURL(selected)); }
              }} style={{ display: "none" }} />
              
              {cameraActive ? (
                <div className="video-container">
                  <video ref={videoRef} autoPlay playsInline />
                  <button type="button" onClick={capturePhoto} className="capture-trigger">Capture</button>
                </div>
              ) : preview ? (
                <div className="preview-container">
                  <img src={preview} alt="Preview" className="img-preview" />
                  <div className="status-overlay"><FaCheckCircle /> Attached</div>
                </div>
              ) : (
                <span className="placeholder-text">No image selected</span>
              )}
              <canvas ref={canvasRef} style={{ display: "none" }} width="400" height="300" />
            </div>
          </div>

          <button type="submit" disabled={loading || !file} className="submit-btn">
            {loading ? "Processing..." : "Submit Shift Log"}
          </button>
        </form>
      </div>

      <style>{`
        .page-wrapper { 
          min-height: 100vh; width: 100vw; 
          background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%); 
          display: flex; justify-content: center; align-items: flex-start; 
          padding: 20px 15px; box-sizing: border-box; font-family: 'Inter', sans-serif; 
        }
        .form-card { 
          background: #ffffff; padding: 30px 20px; border-radius: 24px; 
          width: 100%; max-width: 450px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.05); 
        }
        .header { display: flex; align-items: center; gap: 15px; margin-bottom: 25px; }
        .back-btn { 
          background: #f1f5f9; color: #64748b; border: none; 
          width: 40px; height: 40px; border-radius: 12px; 
          cursor: pointer; display: flex; align-items: center; justify-content: center;
        }
        .header h2 { margin: 0; font-size: 20px; font-weight: 800; color: #1e293b; }

        .field-group { margin-bottom: 15px; }
        .auto-label { 
          display: flex; align-items: center; gap: 6px; margin-bottom: 6px; 
          font-size: 10px; color: #94a3b8; font-weight: 800; text-transform: uppercase; 
        }
        .highlight-label { color: #4f46e5; }

        input { 
          width: 100%; padding: 12px 15px; border-radius: 12px; 
          border: 2px solid #f1f5f9; background: #f8fafc; color: #1e293b; 
          font-size: 16px; outline: none; transition: 0.2s; box-sizing: border-box;
        }
        .readonly-input { background: #f1f5f9; color: #94a3b8; border-color: transparent; }
        .editable-input:focus { border-color: #4f46e5; background: #fff; }
        
        .time-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
        
        .camera-section { margin-top: 20px; }
        .action-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; }
        .action-btn { 
          background: #fff; color: #4f46e5; border: 2px solid #f1f5f9; 
          padding: 10px; border-radius: 12px; cursor: pointer; 
          font-weight: 700; font-size: 13px; display: flex; 
          align-items: center; justify-content: center; gap: 6px;
        }

        .camera-box { 
          border-radius: 16px; background: #f8fafc; 
          border: 2px dashed #e2e8f0; min-height: 100px; 
          display: flex; align-items: center; justify-content: center; overflow: hidden;
        }
        .camera-box.active { border-style: solid; border-color: #4f46e5; }
        
        .video-container { position: relative; width: 100%; line-height: 0; }
        video { width: 100%; height: auto; max-height: 300px; object-fit: cover; }
        .capture-trigger { 
          position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%);
          padding: 8px 20px; background: #4f46e5; color: white; 
          border: none; border-radius: 20px; font-weight: 700; font-size: 12px;
        }

        .preview-container { position: relative; width: 100%; height: 150px; }
        .img-preview { width: 100%; height: 100%; object-fit: cover; }
        .status-overlay {
          position: absolute; inset: 0; background: rgba(16, 185, 129, 0.1);
          display: flex; align-items: center; justify-content: center;
          color: #10b981; font-weight: 800; gap: 5px; font-size: 14px;
        }
        .placeholder-text { color: #94a3b8; font-size: 12px; }

        .submit-btn { 
          width: 100%; padding: 16px; margin-top: 25px; 
          background: #10b981; color: white; border: none; 
          border-radius: 14px; font-weight: 800; font-size: 16px;
        }
        .submit-btn:disabled { opacity: 0.5; }

        @media (max-width: 400px) {
          .form-card { padding: 20px 15px; }
          .time-grid { grid-template-columns: 1fr; gap: 0; }
        }
      `}</style>
    </div>
  );
};

export default EmployeeFinalDayOut;