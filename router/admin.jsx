import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { db } from "../../Backend/firebase.js";
import {
  collection,
  doc,
  getDocs,
  query,
  where,
  addDoc,
  updateDoc,
  deleteDoc
} from "firebase/firestore";

const router = express.Router();
const SECRET = "mysecretkey";

// 🔹 Admin Registration (Only One)
router.post("/register", async (req, res) => {
  const { username, phone, password } = req.body;

  const adminQuery = query(collection(db, "admin"));
  const adminSnapshot = await getDocs(adminQuery);

  if (!adminSnapshot.empty) {
    return res.json({ message: "Admin already registered" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await addDoc(collection(db, "admin"), {
    username,
    phone,
    password: hashedPassword
  });

  res.json({ message: "Admin Registered Successfully" });
});

// 🔹 Admin Login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const q = query(collection(db, "admin"), where("username", "==", username));
  const querySnapshot = await getDocs(q);

  if (querySnapshot.empty)
    return res.json({ message: "Admin not found" });

  let adminData;
  querySnapshot.forEach((doc) => {
    adminData = { id: doc.id, ...doc.data() };
  });

  const match = await bcrypt.compare(password, adminData.password);
  if (!match) return res.json({ message: "Wrong Password" });

  const token = jwt.sign({ id: adminData.id }, SECRET, { expiresIn: "1h" });

  res.json({ message: "Login Success", token });
});

// 🔹 Forgot Password (Using Phone)
router.post("/forgot-password", async (req, res) => {
  const { phone, newPassword } = req.body;

  const hashed = await bcrypt.hash(newPassword, 10);
  const q = query(collection(db, "admin"), where("phone", "==", phone));
  const snapshot = await getDocs(q);

  if (snapshot.empty)
    return res.json({ message: "Phone number not found" });

  snapshot.forEach(async (docItem) => {
    const adminRef = doc(db, "admin", docItem.id);
    await updateDoc(adminRef, { password: hashed });
  });

  res.json({ message: "Password Updated Successfully" });
});

// 🔹 Create User (Admin Only)
router.post("/create-user", async (req, res) => {
  const { username, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);

  await addDoc(collection(db, "users"), { username, password: hashed });

  res.json({ message: "User Created Successfully" });
});

// 🔹 Get All Users
router.get("/all-users", async (req, res) => {
  const usersSnapshot = await getDocs(collection(db, "users"));
  const users = [];
  usersSnapshot.forEach((doc) => {
    users.push({ id: doc.id, ...doc.data() });
  });
  res.json(users);
});

// 🔹 Delete User
router.delete("/delete-user/:id", async (req, res) => {
  const userRef = doc(db, "users", req.params.id);
  await deleteDoc(userRef);
  res.json({ message: "User Deleted" });
});

// 🔹 Edit User
router.put("/edit-user/:id", async (req, res) => {
  const { username, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);

  const userRef = doc(db, "users", req.params.id);
  await updateDoc(userRef, { username, password: hashed });

  res.json({ message: "User Updated" });
});

export default router;
