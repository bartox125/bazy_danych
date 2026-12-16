const express = require('express');
const app = express()
const PORT = process.env.PORT

app.use(express.json())

app.get("/api/health", (req, res) => {
  res.json({ status: "OK" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend działa na porcie ${PORT}`);
});
