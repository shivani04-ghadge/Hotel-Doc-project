import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

const AdminRegister = () => {
  const [data, setData] = useState({ email: "", password: "" });
  const navigate = useNavigate();

  const handleChange = (e) =>
    setData({ ...data, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createUserWithEmailAndPassword(auth, data.email, data.password);
      alert("Admin Registered Successfully");
      navigate("/admin-login");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="register-wrapper">
      <style>{`
        .register-wrapper {
          margin: 0;
          font-family: 'Inter', sans-serif;
          background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
          min-height: 100vh;
          width: 100vw;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px; /* Essential for mobile spacing */
          box-sizing: border-box;
        }

        .container {
          background: #ffffff;
          padding: 50px 40px;
          border-radius: 28px;
          width: 100%;
          max-width: 420px; /* Responsive fluid width */
          color: #1e293b;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1);
          border: 1px solid #ffffff;
          animation: fadeIn 0.6s ease-out;
          display: flex;
          flex-direction: column;
          box-sizing: border-box;
        }

        h2 {
          text-align: center;
          margin: 0;
          font-size: 32px;
          font-weight: 800;
          color: #1e293b;
          letter-spacing: -1px;
        }

        .subtitle {
          text-align: center;
          color: #64748b;
          font-size: 15px;
          margin-top: 10px;
          margin-bottom: 30px;
          font-weight: 500;
          line-height: 1.4;
        }

        form {
          display: flex;
          flex-direction: column;
        }

        .input-group {
          display: flex;
          flex-direction: column;
          gap: 5px;
          margin-bottom: 20px;
        }

        label {
          font-weight: 700;
          font-size: 13px;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-left: 4px;
        }

        input {
          padding: 16px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          outline: none;
          font-size: 16px; /* Prevents auto-zoom on mobile */
          color: #1e293b;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }

        input:focus {
          background: #ffffff;
          border-color: #4f46e5;
          box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1);
        }

        button {
          padding: 16px;
          border: none;
          border-radius: 14px;
          background: #4f46e5;
          color: white;
          font-weight: 700;
          font-size: 16px;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-top: 10px;
          box-shadow: 0 4px 6px -1px rgba(79, 70, 229, 0.2);
        }

        button:hover {
          background: #4338ca;
          transform: translateY(-2px);
          box-shadow: 0 10px 15px -3px rgba(79, 70, 229, 0.3);
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .login-link {
          text-align: center;
          margin-top: 25px;
          font-size: 14px;
          color: #64748b;
          font-weight: 500;
        }

        .login-link span {
          color: #4f46e5;
          cursor: pointer;
          font-weight: 700;
          transition: color 0.2s;
        }

        .login-link span:hover {
          color: #4338ca;
          text-decoration: underline;
        }

        /* Mobile Breakpoints */
        @media (max-width: 480px) {
          .container {
            padding: 35px 25px;
            border-radius: 24px;
          }

          h2 {
            font-size: 26px;
          }

          .subtitle {
            font-size: 14px;
            margin-bottom: 20px;
          }

          input, button {
            padding: 14px;
          }
        }
      `}</style>

      <div className="container">
        <h2>Admin Setup</h2>
        <p className="subtitle">Create an administrator account to manage staff</p>
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Official Email</label>
            <input
              type="email"
              name="email"
              placeholder="e.g. admin@hotel.com"
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label>Security Password</label>
            <input
              type="password"
              name="password"
              placeholder="Minimum 6 characters"
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit">Create Admin Account</button>
        </form>

        <p className="login-link">
          Already have an account? <span onClick={() => navigate("/admin-login")}>Log In</span>
        </p>
      </div>
    </div>
  );
};

export default AdminRegister;