const router = require("express").Router();
const roomController = require("../controller/roomController");
const bookingController = require("../controller/bookingController");

router.get("/", (req, res) => {
  console.log("API is working");
  res.send("API is working");
});

router.get("/health", (req, res) => {
  res.status(200).json({ status: "UP" });
});

// Room routes
router.get("/rooms", roomController.getAllRooms);
router.post("/rooms", roomController.addRoom);
router.put("/rooms/:id", roomController.updateRoom);
router.delete("/rooms/:id", roomController.deleteRoom);

// Booking routes
router.get("/bookings/room/:roomId", bookingController.getBookingsByRoom);
router.get("/bookings/date/:date", bookingController.getBookingsByDate);
router.post("/bookings", bookingController.createBooking);
router.put("/bookings/:id", bookingController.updateBooking);
router.delete("/bookings/:id", bookingController.deleteBooking);

module.exports = router;
