import express from "express";
import mongoose from "mongoose";
import session from "express-session";
import MongoStore from "connect-mongo";
import cors from "cors";
import flash from "connect-flash";
import "dotenv/config";

import authRoutes from "./routes/auth.js";
import noteRoutes from "./routes/notes.js";

const app = express();

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB connected"))
.catch(err => console.error("MongoDB connection error:", err));

const PORT = process.env.PORT;

app.use(cors({ 
    origin: ["http://127.0.0.1:5500", "http://localhost:5500"], 
    credentials: true 
}));

app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI })
}));
app.use(flash());
app.use(express.static("public"));

app.use("/auth", authRoutes);
app.use("/notes", noteRoutes);

app.listen(PORT, () => 
    console.log(`Server running on http://localhost:${PORT}`));