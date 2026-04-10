import express from "express";
import bcrypt from "bcrypt";
import User from "../models/user.js";

const router = express.Router();

router.post("/register", async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password)
        return res.status(400).json({ error: "Missing fields" });
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password: hash });
    req.session.userId = user._id;
    res.json({ msg: "Registered" });
});

router.post("/login", async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password)
        return res.status(400).json({ error: "Missing fields" });
    const user = await User.findOne({ username });
    if (!user)
        return res.status(400).json({ error: "User not found" });
    const match = await bcrypt.compare(password, user.password);
    if (!match)
        return res.status(400).json({ error: "Wrong password" });
    req.session.userId = user._id;
    res.json({ msg: "Logged in" });
});

router.post("/logout", (req, res) => {
    req.session.destroy();
    res.json({ msg: "Logged out" });
});

export default router;