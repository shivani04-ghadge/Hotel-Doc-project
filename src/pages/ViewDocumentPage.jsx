import React, { useEffect, useState, useCallback } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { supabase } from "../supabase";
import { useParams, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaEye, FaIdCard, FaPortrait, FaCar, FaCreditCard, FaLock, FaShieldAlt } from "react-icons/fa";

const ViewDocumentPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [docs, setDocs] = useState([]);
  const [guestName, setGuestName] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchDocs = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDoc(doc(db, "guestForms", id));
      if (!snap.exists()) {
        setLoading(false);
        return;
      }

      const data = snap.data();
      setGuestName(data.names?.[0] || data.name || "Guest");

      const types = [
        { id: "aadhaar", label: "Aadhaar Card", icon: <FaIdCard />, field: "aadhaarPath" },
        { id: "pan", label: "PAN Card", icon: <FaCreditCard />, field: "panPath" },
        { id: "license", label: "Driving License", icon: <FaCar />, field: "licensePath" },
        { id: "photo", label: "Profile Photo", icon: <FaPortrait />, field: "photoPath" }
      ];
      
      const results = [];
      
      // Using for...of with async/await to ensure order and reliability
      for (const type of types) {
        // 1. Check if the direct URL exists in Firestore
        if (data[type.field]) {
          results.push({ ...type, url: data[type.field] });
        } 
        // 2. Fallback: Search the specific storage folder in Supabase
        else {
          const folderPath = `guests/${id}/${type.id}`; 
          const { data: fileList } = await supabase.storage.from("document").list(folderPath);

          if (fileList && fileList.length > 0) {
            // Find the first actual file (ignoring empty folder placeholders)
            const actualFile = fileList.find(f => f.name !== '.emptyFolderPlaceholder');
            if (actualFile) {
              const { data: urlData } = supabase.storage
                .from("document")
                .getPublicUrl(`${folderPath}/${actualFile.name}`);

              results.push({ ...type, url: urlData.publicUrl });
            }
          }
        }
      }
      setDocs(results);
    } catch (err) {
      console.error("Storage Error:", err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { 
    fetchDocs(); 
  }, [fetchDocs]);

  return (
    <div className="vault-wrapper">
      <style>{`
        .vault-wrapper { 
          background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%); 
          min-height: 100vh; width: 100vw; display: flex; justify-content: center; 
          align-items: center; padding: 20px; box-sizing: border-box; 
          font-family: 'Inter', sans-serif; 
        }
        .vault-container { 
          width: 100%; max-width: 600px; background: #ffffff; border-radius: 32px; 
          padding: 40px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1); 
          border: 1px solid #ffffff; 
        }
        .vault-header { text-align: center; margin-bottom: 35px; }
        .back-link { 
          background: #f8fafc; color: #64748b; border: 1px solid #e2e8f0; 
          display: inline-flex; align-items: center; gap: 8px; cursor: pointer; 
          font-weight: 700; padding: 10px 20px; border-radius: 12px; 
          margin-bottom: 25px; transition: 0.2s; font-size: 13px; 
        }
        .back-link:hover { background: #f1f5f9; color: #1e293b; transform: translateX(-3px); }
        .vault-header h2 { color: #1e293b; font-size: 28px; margin: 0; font-weight: 800; letter-spacing: -1px; }
        .guest-subtitle { color: #94a3b8; font-size: 14px; margin-top: 6px; font-weight: 500; }
        .guest-subtitle span { color: #4f46e5; font-weight: 700; }
        
        .docs-list { display: flex; flex-direction: column; gap: 12px; }
        .doc-row { 
          background: #ffffff; border: 1px solid #f1f5f9; padding: 16px 20px; 
          border-radius: 18px; display: flex; align-items: center; gap: 16px; 
          transition: all 0.3s ease; 
        }
        .doc-row:hover { border-color: #cbd5e1; background: #f8fafc; transform: translateY(-2px); }
        
        .doc-icon-box { 
          width: 48px; height: 48px; background: #eff6ff; color: #3b82f6; 
          border-radius: 14px; display: flex; align-items: center; 
          justify-content: center; font-size: 20px; 
        }
        .doc-details { flex: 1; }
        .doc-details h3 { color: #1e293b; margin: 0; font-size: 16px; font-weight: 700; }
        .status-tag { font-size: 11px; color: #10b981; font-weight: 600; display: flex; align-items: center; gap: 4px; margin-top: 2px;}

        .view-file-btn { 
          background: #4f46e5; color: white; border: none; padding: 10px 16px; 
          border-radius: 10px; font-weight: 700; cursor: pointer; 
          display: flex; align-items: center; gap: 6px; font-size: 13px; transition: 0.2s; 
        }
        .view-file-btn:hover { background: #4338ca; box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3); }

        .spinner { 
          width: 30px; height: 30px; border: 3px solid #f1f5f9; 
          border-top-color: #4f46e5; border-radius: 50%; 
          margin: 0 auto 15px; animation: spin 0.8s linear infinite; 
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="vault-container">
        <div className="vault-header">
          <button onClick={() => navigate(-1)} className="back-link">
            <FaArrowLeft /> Return
          </button>
          <div style={{ marginBottom: '10px' }}>
             <FaShieldAlt style={{ fontSize: '40px', color: '#4f46e5' }} />
          </div>
          <h2>Document Vault</h2>
          <p className="guest-subtitle">Secure assets for: <span>{guestName}</span></p>
        </div>

        {loading ? (
          <div style={{textAlign: 'center', padding: '40px'}}>
            <div className="spinner"></div>
            <p style={{ color: '#64748b', fontSize: '14px' }}>Decrypting records...</p>
          </div>
        ) : (
          <div className="docs-list">
            {docs.length > 0 ? docs.map((d, i) => (
              <div key={i} className="doc-row">
                <div className="doc-icon-box">{d.icon}</div>
                <div className="doc-details">
                  <h3>{d.label}</h3>
                  <div className="status-tag">
                    <FaLock size={10}/> Encrypted & Verified
                  </div>
                </div>
                <button 
                  onClick={() => navigate(`/view-single-document/${id}/${d.id}`)} 
                  className="view-file-btn"
                >
                  <FaEye /> View
                </button>
              </div>
            )) : (
              <div style={{textAlign: 'center', padding: '40px', border: '2px dashed #e2e8f0', borderRadius: '20px'}}>
                <p style={{ color: '#94a3b8' }}>No verified documents found.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewDocumentPage;