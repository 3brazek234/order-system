
const express = require("express");
const mqConnection = require("./rabbit");
const app = express();
app.use(express.json());

app.post("/order", async (req, res) => {
  const orderDetails = req.body;
  try {
    await mqConnection.sendToQueue("order_created", orderDetails);
    res.status(200).json({
      message: "Order placed successfully",
      order: orderDetails,
    });
  } catch (error) {
    console.error("Unexpected Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Order service running on port ${PORT}`);
});
