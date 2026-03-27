// eslint-disable-next-line no-unused-vars
import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { supabase } from "../supabase"; 
import { FaArrowLeft, FaSave, FaUserEdit, FaImage, FaUpload, FaBed, FaGlobeAmericas, FaCalendarAlt } from "react-icons/fa";

const EditFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    names: [""],
    ages: [""],
    address: "",
    nationality: "",
    arrivalDateTime: "",
    room_no: "",
    purpose_of_visit: "",
    register_no: "",
    email: "",
    aadhaarPath: "",
    photoPath: "",
    panPath: "",
    licensePath: "",
  });

  useEffect(() => {
    const fetchGuestData = async () => {
      try {
        const docRef = doc(db, "guestForms", id);
        const docSnap = await getDoc(docRef);
        if (!docSnap.exists()) return setLoading(false);

        const data = docSnap.data();
        setFormData({
          ...data,
          names: Array.isArray(data.names) ? data.names : [data.name || ""],
          ages: Array.isArray(data.ages) ? data.ages : [data.age || ""],
          arrivalDateTime: data.arrivalDateTime?.seconds 
            ? new Date(data.arrivalDateTime.seconds * 1000).toISOString().slice(0, 16) 
            : data.arrivalDateTime || "",
        });
      } catch (error) {
        console.error("Fetch error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGuestData();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleArrayChange = (index, value, field) => {
    const updated = [...formData[field]];
    updated[index] = value;
    setFormData({ ...formData, [field]: updated });
  };

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${formData.email}/${type}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("document")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("document").getPublicUrl(filePath);
      
      const fieldMapping = {
        aadhaar: "aadhaarPath",
        photo: "photoPath",
        pan: "panPath",
        license: "licensePath"
      };

      setFormData(prev => ({ ...prev, [fieldMapping[type]]: data.publicUrl }));
    } catch (error) {
      console.error("Upload error:", error);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    try {
      const docRef = doc(db, "guestForms", id);
      await updateDoc(docRef, { ...formData, updatedAt: new Date() });
      alert("Profile updated successfully!");
      navigate("/verify");
    } catch (err) {
      console.log(err);
      alert("Update failed!");
    }
  };

  if (loading) return <div className="loader-container"><div className="spinner"></div></div>;

  return (
    <div className="edit-wrapper">
      <div className="edit-container">
        <header className="edit-header">
          <button className="back-link" onClick={() => navigate(-1)}>
            <FaArrowLeft /> <span className="hide-mobile">Cancel</span>
          </button>
          <h2>Edit Profile</h2>
          <p className="record-id">ID: {id.substring(0, 8).toUpperCase()}</p>
        </header>

        <form onSubmit={handleSaveChanges} className="edit-form-body">
          
          <div className="form-section">
            <h3 className="section-title"><FaUserEdit /> Personal Details</h3>
            <div className="input-grid">
              <div className="input-field full">
                <label>Guest Name(s)</label>
                {formData.names.map((name, i) => (
                  <input 
                    key={i} 
                    value={name} 
                    onChange={(e) => handleArrayChange(i, e.target.value, "names")} 
                    placeholder="Enter full name" 
                    className="mb-2"
                  />
                ))}
              </div>
              <div className="input-field">
                <label><FaBed /> Room Number</label>
                <input name="room_no" value={formData.room_no} onChange={handleChange} />
              </div>
              <div className="input-field">
                <label><FaGlobeAmericas /> Nationality</label>
                <input name="nationality" value={formData.nationality} onChange={handleChange} />
              </div>
              <div className="input-field full">
                <label><FaCalendarAlt /> Arrival Date & Time</label>
                <input type="datetime-local" name="arrivalDateTime" value={formData.arrivalDateTime} onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3 className="section-title"><FaImage /> Documents</h3>
            <div className="doc-grid">
              {[
                { label: "Aadhaar", type: "aadhaar", path: formData.aadhaarPath },
                { label: "Photo", type: "photo", path: formData.photoPath },
                { label: "PAN", type: "pan", path: formData.panPath },
                { label: "License", type: "license", path: formData.licensePath },
              ].map((doc, idx) => (
                <div key={idx} className="doc-card">
                  <div className="doc-preview">
                    {doc.path ? (
                      <img src={doc.path} alt="document" />
                    ) : (
                      <div className="placeholder">EMPTY</div>
                    )}
                  </div>
                  <div className="doc-meta">
                    <span className="doc-name">{doc.label}</span>
                    <label className="upload-btn">
                      <FaUpload />
                      <input type="file" hidden onChange={(e) => handleFileUpload(e, doc.type)} />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button type="submit" className="save-btn" disabled={uploading}>
            {uploading ? "Uploading..." : <><FaSave /> Save Changes</>}
          </button>
        </form>
      </div>

      <style>{`
        .edit-wrapper {
          background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
          min-height: 100vh;
          width: 100vw;
          display: flex;
          justify-content: center;
          align-items: flex-start; /* Better for scrolling on mobile */
          padding: 40px 15px;
          box-sizing: border-box;
          font-family: 'Inter', sans-serif;
        }

        .edit-container {
          width: 100%;
          max-width: 800px;
          background: #ffffff;
          border-radius: 24px;
          padding: 30px;
          box-shadow: 0 15px 30px -10px rgba(0, 0, 0, 0.1);
          border: 1px solid #ffffff;
        }

        .edit-header { 
          display: flex; 
          justify-content: space-between; 
          align-items: center; 
          margin-bottom: 30px; 
          gap: 10px;
        }
        
        .back-link { 
          background: #f1f5f9; border: 1px solid #e2e8f0; color: #64748b; 
          padding: 10px 14px; border-radius: 12px; cursor: pointer; 
          display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 13px;
        }

        .edit-header h2 { color: #1e293b; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px; }
        .record-id { color: #94a3b8; font-size: 10px; font-weight: 700; margin: 0; background: #f8fafc; padding: 4px 8px; border-radius: 6px; }

        .form-section { 
          margin-bottom: 25px; padding: 20px;
          background: #f8fafc; border-radius: 18px; border: 1px solid #f1f5f9;
        }
        
        .section-title { 
          color: #4f46e5; font-size: 12px; text-transform: uppercase; 
          letter-spacing: 1px; margin-bottom: 20px; display: flex; 
          align-items: center; gap: 8px; font-weight: 800;
        }

        .input-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
        .input-field { display: flex; flex-direction: column; gap: 6px; }
        .input-field.full { grid-column: span 2; }
        .input-field label { color: #64748b; font-size: 12px; font-weight: 700; margin-left: 2px; }
        
        input {
          background: #ffffff; border: 1px solid #e2e8f0; color: #1e293b;
          padding: 14px; border-radius: 12px; outline: none; font-size: 16px; /* Prevents mobile zoom */
        }

        .doc-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
        .doc-card { background: #ffffff; border-radius: 14px; padding: 10px; border: 1px solid #e2e8f0; }
        
        .doc-preview { 
          height: 100px; background: #f1f5f9; border-radius: 10px; 
          overflow: hidden; display: flex; align-items: center; 
          justify-content: center; margin-bottom: 10px; border: 1px dashed #cbd5e1;
        }
        .doc-preview img { width: 100%; height: 100%; object-fit: cover; }
        .placeholder { color: #94a3b8; font-size: 9px; font-weight: 800; }

        .doc-meta { display: flex; justify-content: space-between; align-items: center; }
        .doc-name { font-size: 11px; color: #475569; font-weight: 700; }
        
        .upload-btn { 
          background: #eff6ff; color: #3b82f6; width: 32px; height: 32px;
          border-radius: 8px; cursor: pointer; display: flex; 
          align-items: center; justify-content: center; border: 1px solid #dbeafe;
        }

        .save-btn {
          width: 100%; background: #4f46e5; color: white; border: none;
          padding: 16px; border-radius: 14px; font-weight: 800; font-size: 16px;
          cursor: pointer; display: flex; justify-content: center; align-items: center;
          gap: 10px; box-shadow: 0 8px 15px rgba(79, 70, 229, 0.2);
        }

        /* --- MOBILE OPTIMIZATION --- */
        @media (max-width: 650px) {
          .edit-wrapper { padding: 10px 10px 30px 10px; }
          .edit-container { padding: 20px; border-radius: 20px; }
          .edit-header h2 { font-size: 20px; }
          .hide-mobile { display: none; }
          .input-grid { grid-template-columns: 1fr; }
          .input-field.full { grid-column: span 1; }
          .doc-grid { grid-template-columns: 1fr; }
          .doc-preview { height: 140px; }
        }
      `}</style>
    </div>
  );
};

export default EditFormPage;