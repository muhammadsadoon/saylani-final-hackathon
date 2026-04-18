import express from "express";
import morgan from "morgan";
import cors from "cors";
import cookieParser from "cookie-parser";
import { config } from "dotenv";
import conectMongoDB from "./database/db.js";
import * as dns from "dns"; // For resolving hostnames...!
import authRoutes from "./routes/auth.routes.js";
import requestRoutes from "./routes/request.routes.js";
import userRoutes from "./routes/user.routes.js";
import messageRoutes from "./routes/message.routes.js";
import leaderboardRoutes from "./routes/leaderboard.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import aiRoutes from "./routes/ai.routes.js";

function normalizeOrigin(origin) {
  if (!origin) return "";

  const trimmedOrigin = origin.trim().replace(/\/+$/, "");

  if (
    trimmedOrigin.startsWith("http://") ||
    trimmedOrigin.startsWith("https://")
  ) {
    return trimmedOrigin;
  }

  return `http://${trimmedOrigin}`;
}

// const customPath = path.join('uploads', 'images', "img123.png");
// console.log(`Path: ${customPath}`);

dns.setDefaultResultOrder("ipv4first"); // For resolving hostnames to IPv4 addresses first...!
dns.setServers(["1.1.1.1", "8.8.8.8"]); // For setting custom DNS servers...!

// Environment variables config...!
config({
  path: "./.env",
});

// Note: Database connection here...!
conectMongoDB();

// if (!fs.existsSync("uploads")) {
//   fs.mkdirSync("uploads");
// }

// Global variables...!
const port = process.env.PORT || 3000;
const clientOrigin = normalizeOrigin(
  process.env.BASE_URL ||
    process.env.CLIENT_URL ||
    process.env.CORS_ORIGIN ||
    "http://localhost:3000",
);
const app = express();

// Saving file on their respective destination with file name...!
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, "uploads/");
//   },
//   filename: (req, file, cb) => {
//     console.log(`File: ${file}`);
//     const uniqueFileName = Date.now() + "-" + file.originalname;
//     cb(null, uniqueFileName);
//   },
// });

// Multer config...!
// const upload = multer({
//   storage: storage,
//   limits: { fileSize: 5 * 1024 * 1024 }, // 5mb
// });

// Middlewares...!
app.use(express.json());
app.use(morgan("dev"));
app.use(
  cors({
    origin: clientOrigin,
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
// app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/ai", aiRoutes);

app.get("/test", (req, res) => {
  return res?.status(200).send({
    status: true,
    message: "Helplytics AI backend is running",
  });
});

app.use((err, req, res, next) => {
  console.log("Unhandled error:", err);
  return res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

// Multer wala kam
// app.post("/api/upload/file", upload.single('image'), (req, res) => {
//   console.log(`File: ${JSON.stringify(req?.file)}`);
//   try {
//     // 400
//     if (!req?.file) {
//       return res?.status(400).send({
//         status: false,
//         message: "File is required or No file receoved"
//       });
//     };

//     // 200
//     return res?.status(200).send({
//       status: true,
//       message: 'File uploaded succesfully'
//     });
//   }

//   catch (error) {
//     // 500
//     console.log(`Something went wrong while saving image: ${error}`);
//     return res?.status(500).send({
//       status: false,
//       message: "Internal server error"
//     });
//   }
// });

// Server running...!
app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});
