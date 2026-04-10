import express from "express";
import Note from "../models/note.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.get("/", auth, async (req, res) => {
    const notes = await Note.find({userId: req.session.userId})
    .sort({pinned: -1, order: 1});
    res.json(notes);
});

router.post("/", auth, async (req, res) => {
    const { title, content = "", color } = req.body;
    if (!title) return res.status(400).json({ error: "Missing title" });
    const lastNote = await Note.findOne({ userId: req.session.userId })
        .sort({ order: -1 });
    const order = lastNote ? lastNote.order + 1 : 0;
    const note = await Note.create({
        userId: req.session.userId,
        title,
        content,
        color: color || "#ffffff",
        order
    });
    res.json(note);
});

router.put("/reorder", auth, async (req, res) => {
    try {
        const { notes } = req.body;
        if (!Array.isArray(notes)) return res.status(400).json({ error: "Invalid payload" });
        for (const n of notes) {
            await Note.updateOne({ _id: n.noteId, userId: req.session.userId }, { order: n.order });
        }
        res.json({ msg: "Reordered" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to reorder notes" });
    }
});

router.put("/:id", auth, async (req, res) => {
    const { title, content, color } = req.body;
    const note = await Note.findOneAndUpdate({ _id: req.params.id, userId: req.session.userId }, { title, content, color }, { new: true });
    if (!note) return res.status(404).json({ error: "Note not found" });
    res.json(note);
});

router.delete("/:id", auth, async (req, res) => {
    const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.session.userId });
    if (!note) return res.status(404).json({ error: "Note not found" });
    res.json({ msg: "Deleted" });
});

router.patch("/:id/pin", auth, async (req, res) => {
    const note = await Note.findOne({ _id: req.params.id, userId: req.session.userId });
    if (!note) return res.status(404).json({ error: "Note not found" });
    note.pinned = !note.pinned;
    await note.save();
    res.json(note);
});

export default router;