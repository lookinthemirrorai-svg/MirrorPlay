import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import points from "./routes/points.js";
import streaks from "./routes/streaks.js";
import gifts from "./routes/gifts.js";
import challenges from "./routes/challenges.js";
import subscription from "./routes/subscription.js";

const app = express();
app.use(cors());
app.use(helmet());
app.use(express.json({ limit: "2mb" }));
app.use(morgan("tiny"));

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/wallet", points);
app.use("/streaks", streaks);
app.use("/gifts", gifts);
app.use("/challenges", challenges);
app.use("/subscription", subscription);

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API running on ${port}`));
