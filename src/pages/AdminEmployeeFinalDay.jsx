import React, { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc, updateDoc, query, orderBy } from "firebase/firestore";
import { db } from "../firebase";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaTrash, FaEye, FaCheckCircle, FaClock } from "react-icons/fa";

const AdminEmployeeFinalDay = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const q = query(collection(db, "employeeFinalDay"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setEmployees(list);
    } catch (error) {
      console.error("Error fetching employee data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm("Delete this record permanently?")) {
      await deleteDoc(doc(db, "employeeFinalDay", id));
      setEmployees(employees.filter(emp => emp.id !== id));
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    const docRef = doc(db, "employeeFinalDay", id);
    await updateDoc(docRef, { submitted: !currentStatus });
    fetchData();
  };

  return (
    <div className="admin-shift-container">
      {/* Dynamic CSS for Responsiveness */}
      <style>{`
        .admin-shift-container {
          min-height: 100vh;
          width: 100vw;
          background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
          display: flex;
          justify-content: center;
          align-items: flex-start;
          padding: 40px 20px;
          box-sizing: border-box;
          font-family: 'Inter', sans-serif;
          
 
        }
        .admin-shift-card {
          background: #ffffff;
          width: 100%;
          max-width: 1100px;
          border-radius: 28px;
          padding: 30px;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.05);
          border: 1px solid #e2e8f0;
        }
        .admin-shift-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          gap: 15px;
        }
        .admin-shift-title { color: #1e293b; margin: 0; font-size: 26px; fontWeight: 800; }
        
        .table-responsive {
          width: 100%;
          overflow-x: auto;
        }

        /* Mobile Card Layout */
        @media (max-width: 768px) {
          .admin-shift-container { padding: 20px 10px; }
          .admin-shift-card { padding: 15px; border-radius: 16px; }
          .admin-shift-header { flex-direction: column; align-items: flex-start; }
          
          .responsive-table thead {
            display: none; /* Hide table headers on mobile */
          }
          .responsive-table, .responsive-table tbody, .responsive-table tr, .responsive-table td {
            display: block;
            width: 100%;
          }
          .responsive-table tr {
            margin-bottom: 20px;
            border: 1px solid #f1f5f9;
            border-radius: 15px;
            padding: 15px;
            background: #fff;
            box-shadow: 0 2px 4px rgba(0,0,0,0.02);
          }
          .responsive-table td {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px 0;
            border-bottom: 1px solid #f8fafc;
          }
          .responsive-table td::before {
            content: attr(data-label);
            font-weight: 700;
            color: #64748b;
            font-size: 12px;
            text-transform: uppercase;
          }
          .responsive-table td:last-child { border-bottom: none; }
        }
      `}</style>

      <div className="admin-shift-card">
        <div className="admin-shift-header">
          <div>
            <h2 className="admin-shift-title">Shift End Logs</h2>
            <p style={styles.subtitle}>Monitor employee clock-out times</p>
          </div>
          <button onClick={() => navigate("/admin-dashboard")} style={styles.backBtn}>
            <FaArrowLeft /> Dashboard
          </button>
        </div>

        {loading ? (
          <div style={styles.loader}>
            <p>Loading shift records...</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="responsive-table" style={styles.table}>
              <thead>
                <tr style={styles.theadRow}>
                  <th style={{ padding: '18px' }}>Employee</th>
                  <th>Date</th>
                  <th>Shift Times</th>
                  <th style={{ textAlign: 'center' }}>Evidence</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right', paddingRight: '20px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id} style={styles.row}>
                    <td data-label="Employee" style={styles.cell}>
                      <div>
                        <div style={styles.empName}>{emp.name || "N/A"}</div>
                        <div style={styles.empEmail}>{emp.employeeEmail}</div>
                      </div>
                    </td>
                    <td data-label="Date" style={styles.cell}>{emp.date}</td>
                    <td data-label="Shift" style={styles.cell}>
                      <div style={{ fontSize: '13px', fontWeight: '600' }}>
                        <span style={{ color: '#10b981' }}>In: {emp.inTime}</span><br />
                        <span style={{ color: '#ef4444' }}>Out: {emp.outTime}</span>
                      </div>
                    </td>
                    <td data-label="Evidence" style={{ ...styles.cell, textAlign: 'center' }}>
                      {emp.registerPhoto ? (
                        <button 
                          onClick={() => window.open(emp.registerPhoto, '_blank')}
                          style={styles.viewBtn}
                        >
                          <FaEye /> View
                        </button>
                      ) : <span style={{color: '#94a3b8', fontSize: '12px'}}>No Photo</span>}
                    </td>
                    <td data-label="Status" style={styles.cell}>
                      <button 
                        onClick={() => toggleStatus(emp.id, emp.submitted)}
                        style={{
                          ...styles.statusBadge, 
                          background: emp.submitted ? "#ecfdf5" : "#fff1f2", 
                          color: emp.submitted ? "#10b981" : "#ef4444", 
                          borderColor: emp.submitted ? "#d1fae5" : "#fee2e2"
                        }}
                      >
                        {emp.submitted ? <FaCheckCircle /> : <FaClock />} 
                        {emp.submitted ? " Approved" : " Pending"}
                      </button>
                    </td>
                    <td data-label="Action" style={{ ...styles.cell, textAlign: 'right' }}>
                      <button onClick={() => handleDelete(emp.id)} style={styles.deleteBtn}>
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  subtitle: { color: "#64748b", margin: "5px 0 0 0", fontSize: "14px", fontWeight: "500" },
  backBtn: { 
    display: "flex", alignItems: "center", gap: "8px",
    padding: "10px 18px", background: "#f1f5f9", border: "1px solid #e2e8f0", 
    borderRadius: "12px", color: "#64748b", cursor: "pointer", fontWeight: "600",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  theadRow: { 
    textAlign: "left", background: "#f8fafc", borderBottom: "2px solid #f1f5f9",
    color: "#64748b", fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px"
  },
  row: { borderBottom: "1px solid #f1f5f9" },
  cell: { padding: "18px 12px", color: "#1e293b", fontSize: "14px" },
  empName: { fontWeight: "700", color: "#1e293b", fontSize: "15px" },
  empEmail: { fontSize: "12px", color: "#64748b" },
  viewBtn: {
    background: "#eff6ff", color: "#3b82f6", 
    border: "1px solid #dbeafe", padding: "6px 14px", borderRadius: "10px", 
    cursor: "pointer", fontSize: "12px", fontWeight: "600", display: "inline-flex", alignItems: "center", gap: "5px"
  },
  statusBadge: {
    padding: "6px 12px", borderRadius: "20px", cursor: "pointer", 
    fontSize: "12px", fontWeight: "700", border: "1px solid",
    display: "inline-flex", alignItems: "center", gap: "6px"
  },
  deleteBtn: {
    background: "#fff1f2", color: "#ef4444", 
    border: "1px solid #fee2e2", padding: "10px", borderRadius: "10px", cursor: "pointer",
  },
  loader: { textAlign: "center", padding: "50px", color: "#64748b" }
};

export default AdminEmployeeFinalDay;