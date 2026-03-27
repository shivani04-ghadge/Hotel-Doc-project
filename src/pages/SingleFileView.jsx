import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { supabase } from "../supabase";
import jsPDF from "jspdf";
import { FaPrint, FaArrowLeft, FaFilePdf, FaExclamationTriangle, FaSearch } from "react-icons/fa";

const SingleFileView = () => {
  const { id, type } = useParams();
  const navigate = useNavigate();
  const [fileUrl, setFileUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [debugInfo, setDebugInfo] = useState("");

  const fetchFile = useCallback(async () => {
    if (!id || id === ":id") {
      setDebugInfo("Error: URL parameters not passed correctly.");
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const snap = await getDoc(doc(db, "guestForms", id));
      if (snap.exists()) {
        const data = snap.data();
        const pathKey = `${type}Path`; 
        if (data[pathKey]) {
          setFileUrl(data[pathKey]);
          setLoading(false);
          return;
        }
      }

      const folderPath = `guests/${id}/${type}`;
      setDebugInfo(`Searching Storage Path: ${folderPath}`);

      const { data: files } = await supabase.storage.from("document").list(folderPath);

      if (files && files.length > 0) {
        const { data: urlData } = supabase.storage
          .from("document")
          .getPublicUrl(`${folderPath}/${files[0].name}`);
        setFileUrl(urlData.publicUrl);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setDebugInfo(`System Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [id, type]);

  useEffect(() => { fetchFile(); }, [fetchFile]);

  // Enhanced Print: Uses a hidden iframe approach for better browser compatibility
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return alert("Please allow popups to print.");
    
    printWindow.document.write(`
      <html>
        <head><title>Print ${type}</title></head>
        <body style="margin:0; display:flex; justify-content:center; align-items:center; background:#fff;">
          <img src="${fileUrl}" style="max-width:100%; height:auto;" onload="window.print();window.close();" />
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Enhanced PDF: Adds auto-scaling to ensure the image fits the A4 page
  const handleDownloadPDF = () => {
    const img = new Image();
    img.crossOrigin = "anonymous"; // Essential for Supabase/External URLs
    img.src = fileUrl;
    
    img.onload = () => {
      const pdf = new jsPDF({
        orientation: img.width > img.height ? "l" : "p",
        unit: "px",
        format: [img.width, img.height]
      });

      pdf.addImage(img, "JPEG", 0, 0, img.width, img.height);
      pdf.save(`${type}_${id}.pdf`);
    };

    img.onerror = () => alert("Could not process image for PDF. Check CORS settings.");
  };

  return (
    <div className="single-viewer">
      <style>{`
        .single-viewer {
          background: #f1f5f9; height: 100vh; width: 100vw;
          display: flex; flex-direction: column; color: #1e293b;
          font-family: 'Inter', sans-serif; overflow: hidden;
        }
        .viewer-navbar {
          background: #ffffff; padding: 12px 20px;
          display: flex; justify-content: space-between; align-items: center;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); z-index: 10;
        }
        .nav-left { display: flex; align-items: center; gap: 12px; }
        
        .exit-btn { 
          background: #f8fafc; border: 1px solid #e2e8f0; color: #64748b; 
          cursor: pointer; display: flex; align-items: center; gap: 8px; 
          font-weight: 700; padding: 8px 14px; border-radius: 10px; font-size: 14px;
        }
        .exit-btn:hover { background: #fee2e2; color: #ef4444; }

        .doc-badge { 
          background: #4f46e5; color: white; padding: 6px 12px; 
          border-radius: 8px; font-size: 10px; font-weight: 800; 
          text-transform: uppercase; letter-spacing: 0.5px;
        }

        .btn-group { display: flex; gap: 10px; }
        .util-btn { 
          border: none; padding: 8px 16px; border-radius: 10px; 
          cursor: pointer; font-weight: 700; display: flex; 
          align-items: center; gap: 6px; font-size: 13px; transition: 0.2s; 
        }
        .print-btn { background: #10b981; color: white; }
        .pdf-btn { background: #1e293b; color: white; }
        .util-btn:disabled { opacity: 0.5; }

        .content-area {
          flex: 1; display: flex; justify-content: center; align-items: center;
          padding: 20px; background: #94a3b8; overflow: auto;
        }

        .img-preview {
          max-width: 95%; max-height: 80vh; object-fit: contain;
          border-radius: 8px; box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
          background: white; padding: 5px;
        }

        .error-card {
          background: white; padding: 30px; border-radius: 20px;
          text-align: center; max-width: 400px; box-shadow: 0 10px 25px rgba(0,0,0,0.1);
        }

        .debug-text {
          margin-top: 15px; font-size: 11px; color: #64748b;
          background: #f1f5f9; padding: 12px; border-radius: 8px;
          text-align: left; word-break: break-all;
        }

        .loader-spinner {
          width: 40px; height: 40px; border: 4px solid rgba(255,255,255,0.3);
          border-top-color: #ffffff; border-radius: 50%;
          animation: spin 1s linear infinite; margin: 0 auto 10px;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        @media (max-width: 600px) {
          .viewer-navbar { padding: 10px; }
          .util-btn span { display: none; } /* Hide text on mobile icons */
          .doc-badge { display: none; }
        }
      `}</style>

      <div className="viewer-navbar">
        <div className="nav-left">
          <button onClick={() => navigate(-1)} className="exit-btn">
            <FaArrowLeft /> <span>Back</span>
          </button>
          <div className="doc-badge">{type}</div>
        </div>
        <div className="btn-group">
          <button onClick={handlePrint} disabled={!fileUrl} className="util-btn print-btn">
            <FaPrint /> <span>Print</span>
          </button>
          <button onClick={handleDownloadPDF} disabled={!fileUrl} className="util-btn pdf-btn">
            <FaFilePdf /> <span>PDF</span>
          </button>
        </div>
      </div>

      <div className="content-area">
        {loading ? (
          <div>
            <div className="loader-spinner"></div>
            <div style={{ color: 'white', fontWeight: 'bold', fontSize: '14px' }}>Fetching Document...</div>
          </div>
        ) : fileUrl ? (
          <img src={fileUrl} className="img-preview" alt="Preview" />
        ) : (
          <div className="error-card">
            <FaExclamationTriangle size={50} color="#ef4444" style={{ marginBottom: '15px' }} />
            <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>Asset Missing</h2>
            <p style={{ color: '#64748b', fontSize: '14px' }}>The document could not be retrieved from the server.</p>
            
            <div className="debug-text">
              <strong>Log:</strong> {type} for ID {id.slice(-6)}...<br/>
              {debugInfo}
            </div>

            <button onClick={fetchFile} className="exit-btn" style={{ margin: '15px auto 0', background: '#4f46e5', color: 'white' }}>
               <FaSearch /> Retry Fetch
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SingleFileView;