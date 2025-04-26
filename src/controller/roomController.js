const Room = require("../model/room");

const getAllRooms = async (req, res) => {
  try {
    const rooms = await Room.findAll();
    res.status(200).json({ message: "Room fetch successfully", rooms });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch rooms" });
  }
};

const addRoom = async (req, res) => {
  try {
    const { name, capacity } = req.body;
    if (!name || !capacity) {
      return res.status(400).json({ error: "Name and capacity are required" });
    }
    const room = await Room.create({ name, capacity });
    res.status(201).json({ message: "Room added successfully", room });
  } catch (error) {
    res.status(500).json({ error: "Failed to add room" });
  }
};

const updateRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, capacity } = req.body;
    const room = await Room.findByPk(id);
    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }
    room.name = name || room.name;
    room.capacity = capacity || room.capacity;
    await room.save();
    res.status(201).json({ message: "Room updated successfully", room });
  } catch (error) {
    res.status(500).json({ error: "Failed to update room" });
  }
};

const deleteRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const room = await Room.findByPk(id);
    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }
    await room.destroy();
    res.status(200).json({ message: "Room deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete room" });
  }
};

module.exports = {
  getAllRooms,
  addRoom,
  updateRoom,
  deleteRoom,
};
