import mongoose from "mongoose";

const noteSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    title: String,
    content: String,
    pinned: {
        type: Boolean,
        default: false
    },
    order: {
        type: Number,
        default: 0
    },
    color: {
        type: String,
        default: "#ffffff"
    }
}, {
    timestamps: true
});

export default mongoose.model("Note", noteSchema);