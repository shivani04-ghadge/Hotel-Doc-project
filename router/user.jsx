import express from "express";
import { db } from "../../Backend/firebase.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { collection, query, where, getDocs } from "firebase/firestore";

const router = express.Router();
const SECRET = "mysecretkey";

// 🔹 User Login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const q = query(collection(db, "users"), where("username", "==", username));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return res.json({ message: "User not found" });
    }

    let userData;
    snapshot.forEach((doc) => {
      userData = { id: doc.id, ...doc.data() };
    });

    const match = await bcrypt.compare(password, userData.password);
    if (!match) {
      return res.json({ message: "Wrong Password" });
    }

    const token = jwt.sign({ id: userData.id }, SECRET, { expiresIn: "1h" });

    res.json({ message: "Login Success", token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error", error: err });
  }
});

export default router;
