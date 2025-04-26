const Booking = require("../model/booking");
const Room = require("../model/room");
const { Op } = require("sequelize");

// Business hours and duration limits
const BUSINESS_START = "08:00:00";
const BUSINESS_END = "18:00:00";
const MIN_DURATION_MINUTES = 30;
const MAX_DURATION_HOURS = 4;

const getBookingsByRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const bookings = await Booking.findAll({
      where: { roomId },
      order: [
        ["date", "ASC"],
        ["startTime", "ASC"],
      ],
    });
    res
      .status(200)
      .json({ message: "Bookings fetched successfully", bookings });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
};

const getBookingsByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const bookings = await Booking.findAll({
      where: { date },
      order: [
        ["roomId", "ASC"],
        ["startTime", "ASC"],
      ],
    });
    res
      .status(200)
      .json({ message: "Bookings fetched by date successfully", bookings });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
};

const createBooking = async (req, res) => {
  try {
    const { roomId, date, startTime, endTime, title, description } = req.body;

    if (!roomId || !date || !startTime || !endTime) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Validate time order
    if (startTime >= endTime) {
      return res
        .status(400)
        .json({ error: "Start time must be before end time" });
    }

    // Validate business hours
    if (startTime < BUSINESS_START || endTime > BUSINESS_END) {
      return res.status(400).json({
        error: "Booking must be within business hours (8:00 AM - 6:00 PM)",
      });
    }

    // Validate duration limits
    const start = new Date(`1970-01-01T${startTime}Z`);
    const end = new Date(`1970-01-01T${endTime}Z`);
    const durationMinutes = (end - start) / (1000 * 60);
    if (durationMinutes < MIN_DURATION_MINUTES) {
      return res
        .status(400)
        .json({ error: "Minimum booking duration is 30 minutes" });
    }
    if (durationMinutes > MAX_DURATION_HOURS * 60) {
      return res
        .status(400)
        .json({ error: "Maximum booking duration is 4 hours" });
    }

    // Check for conflicts
    const conflict = await Booking.findOne({
      where: {
        roomId,
        date,
        [Op.or]: [
          {
            startTime: {
              [Op.between]: [startTime, endTime],
            },
          },
          {
            endTime: {
              [Op.between]: [startTime, endTime],
            },
          },
          {
            startTime: {
              [Op.lte]: startTime,
            },
            endTime: {
              [Op.gte]: endTime,
            },
          },
        ],
      },
    });

    if (conflict) {
      return res.status(409).json({
        error: "Booking conflict detected for the selected room and time",
      });
    }

    const booking = await Booking.create({
      roomId,
      date,
      startTime,
      endTime,
      title,
      description,
    });

    res.status(201).json({ message: "Booking created successfully", booking });
  } catch (error) {
    res.status(500).json({ error: "Failed to create booking" });
  }
};

const updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { roomId, date, startTime, endTime, title, description } = req.body;

    const booking = await Booking.findByPk(id);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    if (startTime && endTime && startTime >= endTime) {
      return res
        .status(400)
        .json({ error: "Start time must be before end time" });
    }

    if (startTime && endTime) {
      if (startTime < BUSINESS_START || endTime > BUSINESS_END) {
        return res.status(400).json({
          error: "Booking must be within business hours (8:00 AM - 6:00 PM)",
        });
      }
      const start = new Date(`1970-01-01T${startTime}Z`);
      const end = new Date(`1970-01-01T${endTime}Z`);
      const durationMinutes = (end - start) / (1000 * 60);
      if (durationMinutes < MIN_DURATION_MINUTES) {
        return res
          .status(400)
          .json({ error: "Minimum booking duration is 30 minutes" });
      }
      if (durationMinutes > MAX_DURATION_HOURS * 60) {
        return res
          .status(400)
          .json({ error: "Maximum booking duration is 4 hours" });
      }
    }

    // Check for conflicts excluding current booking
    const conflict = await Booking.findOne({
      where: {
        roomId: roomId || booking.roomId,
        date: date || booking.date,
        id: { [Op.ne]: id },
        [Op.or]: [
          {
            startTime: {
              [Op.between]: [
                startTime || booking.startTime,
                endTime || booking.endTime,
              ],
            },
          },
          {
            endTime: {
              [Op.between]: [
                startTime || booking.startTime,
                endTime || booking.endTime,
              ],
            },
          },
          {
            startTime: {
              [Op.lte]: startTime || booking.startTime,
            },
            endTime: {
              [Op.gte]: endTime || booking.endTime,
            },
          },
        ],
      },
    });

    if (conflict) {
      return res.status(409).json({
        error: "Booking conflict detected for the selected room and time",
      });
    }

    booking.roomId = roomId || booking.roomId;
    booking.date = date || booking.date;
    booking.startTime = startTime || booking.startTime;
    booking.endTime = endTime || booking.endTime;
    booking.title = title || booking.title;
    booking.description = description || booking.description;

    await booking.save();
    res.status(200).json({ message: "Booking updated successfully", booking });
  } catch (error) {
    res.status(500).json({ error: "Failed to update booking" });
  }
};

const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findByPk(id);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }
    await booking.destroy();
    res.status(200).json({ message: "Booking deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete booking" });
  }
};

module.exports = {
  getBookingsByRoom,
  getBookingsByDate,
  createBooking,
  updateBooking,
  deleteBooking,
};
