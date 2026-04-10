export default function isAuthenticated(req, res, next) {
    console.log("Auth middleware - Session ID:", req.sessionID);
    console.log("Auth middleware - userId:", req.session.userId);
    if (!req.session.userId) {
        console.log("Auth failed - no userId");
        return res.status(401).json({ error: "Unauthorized" });
    }
    console.log("Auth passed");
    next();
}