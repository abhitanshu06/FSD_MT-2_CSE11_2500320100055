import express from 'express';
import Booking from '../models/booking.js';
import Room from '../models/room.js';
import Customer from '../models/customer.js';

const app = express.Router();

app.post('/', async (req, res) => {
    try {
        const {
            customerId, roomId, checkInDate,
            checkOutDate, numberOfGuests
        } = req.body;

        const customer = await Customer.findById(customerId);
        const room = await Room.findById(roomId);

        if (!customer || !room)
            return res.status(404).json({
                message: "Customer or Room not found"
            });

        if (room.status !== "Available")
            return res.status(400).json({
                message: "Room is not available"
            });

        if (!Number.isInteger(numberOfGuests) ||
            numberOfGuests < 1 ||
            numberOfGuests > room.capacity)
            return res.status(400).json({
                message: "Invalid number of guests"
            });

        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);

        if (isNaN(checkIn.getTime()) ||
            isNaN(checkOut.getTime()) ||
            checkOut <= checkIn)
            return res.status(400).json({
                message: "Invalid booking dates"
            });

        const existingBooking = await Booking.findOne({
            roomId,
            bookingStatus: "Confirmed",
            checkInDate: { $lt: checkOut },
            checkOutDate: { $gt: checkIn }
        });

        if (existingBooking)
            return res.status(400).json({
                message: "Room is already booked"
            });

        const nights = Math.ceil(
            (checkOut - checkIn) / (1000 * 60 * 60 * 24)
        );

        const booking = await Booking.create({
            customerId,
            roomId,
            checkInDate,
            checkOutDate,
            numberOfGuests,
            totalAmount: nights * room.pricePerNight,
            bookingStatus: "Confirmed"
        });

        res.status(201).json(booking);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.get('/', async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate("customerId")
            .populate("roomId");

        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/:id', async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id)
            .populate("customerId")
            .populate("roomId");

        if (!booking)
            return res.status(404).json({
                message: "Booking not found"
            });

        res.json(booking);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.get('/customer/:customerId', async (req, res) => {
    try {
        const bookings = await Booking.find({
            customerId: req.params.customerId
        }).populate("customerId").populate("roomId");

        res.json(bookings);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.put('/:id/cancel', async (req, res) => {
    try {
        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { bookingStatus: "Cancelled" },
            { new: true }
        );

        if (!booking)
            return res.status(404).json({
                message: "Booking not found"
            });

        res.json(booking);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default app;