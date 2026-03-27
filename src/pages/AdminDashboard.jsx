import React, { useState, useEffect } from "react";
import { 
  collection, 
  getDocs, 
  deleteDoc, 
  doc, 
  updateDoc, 
  addDoc 
} from "firebase/firestore";
import { createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { db, auth } from "../firebase";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [editPassword, setEditPassword] = useState("");

  const navigate = useNavigate();
  const usersCollection = collection(db, "users");

  const fetchUsers = async () => {
    try {
      const snapshot = await getDocs(usersCollection);
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUsers(list);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async () => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await addDoc(usersCollection, {
        email: userCredential.user.email,
        createdAt: new Date(),
      });
      alert("User Created Successfully");
      setEmail("");
      setPassword("");
      fetchUsers();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    await deleteDoc(doc(db, "users", id));
    fetchUsers();
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setEditPassword("");
  };

  const saveEdit = async () => {
    if (!editPassword) return alert("Enter new password");
    await updateDoc(doc(db, "users", editingUser.id), { password: editPassword });
    alert("Password updated successfully");
    setEditingUser(null);
    fetchUsers();
  };

  const logout = async () => {
    await signOut(auth);
    navigate("/admin-login");
  };

  return (
    <div className="admin-page-wrapper">
      <style>{`
        /* FORCED FULL-SCREEN CENTERING */
        .admin-page-wrapper {
          background: #f1f5f9;
          min-height: 100vh;
          width: 100vw;
          display: flex;
          justify-content: center; /* Center horizontally */
          align-items: flex-start; /* Start from top but centered */
          padding: 40px 20px;
          box-sizing: border-box;
          font-family: 'Inter', sans-serif;
        }

        .admin-card {
          width: 100%;
          max-width: 900px;
          background: white;
          border-radius: 16px;
          padding: 30px;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
          margin: 0 auto; /* Ensure center alignment */
        }

        .header-flex {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          border-bottom: 2px solid #f1f5f9;
          padding-bottom: 20px;
        }

        .header-flex h2 { margin: 0; font-size: 28px; color: #1e293b; font-weight: 800; }
        
        .logout-btn { 
          background: #ef4444; color: white; border: none; padding: 10px 20px; 
          border-radius: 10px; cursor: pointer; font-weight: 700; transition: 0.2s;
        }
        .logout-btn:hover { background: #dc2626; transform: translateY(-1px); }

        .nav-section {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 30px;
        }
        .nav-btn {
          background: #4f46e5; color: white; border: none; padding: 18px;
          border-radius: 12px; cursor: pointer; font-weight: 600; font-size: 16px;
          transition: 0.2s; display: flex; align-items: center; justify-content: center; gap: 10px;
        }
        .nav-btn:hover { background: #4338ca; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3); }

        .management-section h3 { font-size: 20px; color: #1e293b; margin-bottom: 20px; font-weight: 700; }
        
        .input-row {
          display: flex;
          gap: 12px;
          margin-bottom: 35px;
        }
        .input-row input {
          flex: 1; padding: 14px; border: 1px solid #cbd5e1; border-radius: 10px; outline: none; font-size: 15px;
        }
        .input-row input:focus { border-color: #4f46e5; ring: 2px solid #c7d2fe; }
        
        .create-btn {
          background: #10b981; color: white; border: none; padding: 0 30px;
          border-radius: 10px; cursor: pointer; font-weight: 700; transition: 0.2s;
        }
        .create-btn:hover { background: #059669; }

        .admin-table { width: 100%; border-collapse: collapse; }
        .admin-table th { text-align: left; padding: 15px; background: #f8fafc; color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
        .admin-table td { padding: 15px; border-bottom: 1px solid #f1f5f9; font-size: 15px; color: #334155; }
        
        .action-cells { display: flex; gap: 10px; justify-content: flex-end; }
        .edit-btn { background: #eef2ff; color: #4f46e5; border: 1px solid #e0e7ff; padding: 8px 14px; border-radius: 8px; cursor: pointer; font-weight: 600; }
        .delete-btn { background: #fef2f2; color: #ef4444; border: 1px solid #fee2e2; padding: 8px 14px; border-radius: 8px; cursor: pointer; font-weight: 600; }

        /* MODAL */
        .edit-overlay {
          position: fixed; top:0; left:0; width:100%; height:100%;
          background: rgba(15, 23, 42, 0.7); display: flex; justify-content: center; align-items: center; z-index: 100; backdrop-filter: blur(4px);
        }
        .edit-modal { background: white; padding: 35px; border-radius: 20px; width: 90%; max-width: 420px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.2); }

        /* MOBILE FIXES */
        @media (max-width: 768px) {
          .admin-page-wrapper { padding: 15px 10px; }
          .admin-card { padding: 20px; border-radius: 12px; }
          .nav-section { grid-template-columns: 1fr; }
          .input-row { flex-direction: column; }
          .create-btn { padding: 14px; }
          .admin-table thead { display: none; }
          .admin-table tr { display: block; border: 1px solid #e2e8f0; margin-bottom: 15px; border-radius: 12px; padding: 15px; }
          .admin-table td { display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 8px 0; border: none; }
          .admin-table td::before { content: "Staff Email:"; font-weight: 700; color: #64748b; font-size: 12px; }
          .action-cells { justify-content: center; border-top: 1px solid #f1f5f9; padding-top: 12px; margin-top: 5px; }
          .edit-btn, .delete-btn { flex: 1; text-align: center; }
        }
      `}</style>

      <div className="admin-card">
        <div className="header-flex">
          <h2>Admin Panel</h2>
          <button className="logout-btn" onClick={logout}>Logout</button>
        </div>

        <div className="nav-section">
          <button className="nav-btn" onClick={() => navigate("/allforms")}>
            📊 View Guest Data
          </button>
          <button className="nav-btn" onClick={() => navigate("/admin-employee-final-day")}>
            🕒 Employee Shift Logs
          </button>
        </div>

        <div className="management-section">
          <h3>Add New Staff</h3>
          <div className="input-row">
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button className="create-btn" onClick={handleCreate}>Create</button>
          </div>
        </div>

        <div className="table-wrapper">
          <h3>Staff Accounts</h3>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Email</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.email}</td>
                  <td className="action-cells">
                    <button className="edit-btn" onClick={() => handleEdit(u)}>Edit</button>
                    <button className="delete-btn" onClick={() => handleDelete(u.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {editingUser && (
          <div className="edit-overlay">
            <div className="edit-modal">
              <h4 style={{fontSize: '20px', margin: '0 0 10px 0'}}>Update Password</h4>
              <p style={{fontSize: '14px', color: '#64748b', marginBottom: '20px'}}>User: {editingUser.email}</p>
              <input
                type="password"
                placeholder="New Password"
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
                style={{width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '20px'}}
              />
              <div className="modal-actions" style={{display: 'flex', gap: '10px'}}>
                <button className="save-btn" onClick={saveEdit} style={{flex: 1, background: '#4f46e5', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600'}}>Save Changes</button>
                <button className="cancel-btn" onClick={() => setEditingUser(null)} style={{flex: 1, background: '#94a3b8', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600'}}>Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;