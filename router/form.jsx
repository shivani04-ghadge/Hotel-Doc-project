import express from "express";
import { db } from "../../Backend/firebase.js";
import multer from "multer";
import { collection, addDoc, getDocs } from "firebase/firestore";

const router = express.Router();

// 🔹 Submit Form
router.post("/submit", async (req, res) => {
  try {
    const data = req.body;

    await addDoc(collection(db, "guest_form"), data);

    res.json({ message: "Form Submitted Successfully" });
  } catch (err) {
    console.error(err);
    res.json({ message: "Error submitting form", error: err });
  }
});

// 🔹 File Upload
const storage = multer.diskStorage({
  destination: "./uploads",
  filename: (req, file, cb) => {
    cb(null, Date.now() + file.originalname);
  },
});

const upload = multer({ storage });

router.post("/upload", upload.single("document"), (req, res) => {
  res.json({
    message: "File Uploaded Successfully",
    file: req.file.filename,
  });
});

// 🔹 Get All Forms
router.get("/all", async (req, res) => {
  try {
    const snapshot = await getDocs(collection(db, "guest_form"));
    const forms = [];
    snapshot.forEach((doc) => {
      forms.push({ id: doc.id, ...doc.data() });
    });
    res.json(forms);
  } catch (err) {
    console.error(err);
    res.json({ message: "Error fetching forms", error: err });
  }
});

// 🔹 Get Forms for Specific User
router.get("/by-user/:email", async (req, res) => {
  try {
    const email = req.params.email;
    const snapshot = await getDocs(
      // eslint-disable-next-line no-undef
      query(collection(db, "guest_form"), where("email", "==", email))
    );

    const forms = [];
    snapshot.forEach((doc) => {
      forms.push({ id: doc.id, ...doc.data() });
    });

    res.json(forms);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching user forms", error: err });
  }
});


export default router;
