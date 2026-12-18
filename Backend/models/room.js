import mongoose from "mongoose";

const roomSchema = new mongoose.Schema({
    roomNumber: {
        type: String,
        required: true,
        unique: true
    },
    roomType: {
        type: String,
        enum: ["Single", "Double", "Deluxe"],
        required: true
    },
    pricePerNight: {
        type: Number,
        required: true,
        min: 1
    },
    capacity: {
        type: Number,
        required: true,
        min: 1
    },
    amenities: [String],
    status: {
        type: String,
        enum: ["Available", "Maintenance"],
        default: "Available"
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model("Room", roomSchema);