import express from "express";
import cors from "cors";
import connectDB from "./db.js";
import roomroutes from "./routes/roomroutes.js";
import customerroutes from "./routes/customerroutes.js";
import bookingroutes from "./routes/bookingroutes.js";

const PORT = 3200;
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/rooms", roomroutes);
app.use("/api/customers", customerroutes);
app.use("/api/bookings", bookingroutes);

app.get("/", (req, res) => {
    res.send("API is running.");
});

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log('Server is running on port', PORT);
    });
});