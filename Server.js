const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const Message = require("./models/Message");

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect("mongodb+srv://Kutty:LouisMuthusamy@skill-swap-pro.pdlbycu.mongodb.net/?appName=Skill-Swap-pro")
.then(() => console.log("MongoDB connected"))
.catch(err => console.log(err));

app.get("/api/messages/:user1/:user2", async (req, res) => {
  const { user1, user2 } = req.params;
  try {
    const messages = await Message.find({
      $or: [
        { sender: user1, receiver: user2 },
        { sender: user2, receiver: user1 }
      ]
    }).sort({ timestamp: 1 }); 
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("private_message", async ({ content, to, from }) => {
    try {
      const message = new Message({ sender: from, receiver: to, content });
      await message.save();
    } catch (err) {
      console.log("Error saving message:", err);
    }

    io.to(to).emit("receive_message", { content, from });
  });

  socket.on("join_room", (room) => {
    socket.join(room);
  });
  socket.on("join_room", (room) => {
  socket.join(room);
  console.log(`User joined room: ${room}`);
});

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(5000, () => console.log("Server running on port 5000"));