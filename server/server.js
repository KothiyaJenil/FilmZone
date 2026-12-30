import "dotenv/config";

import express from "express";
import morgan from "morgan";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import connectDB from "./config/db.js";

import errorHandler from "./middleware/error.middleware.js";
import notFound from "./middleware/notFound.middleware.js";

import authRouter from "./routes/auth.router.js";
import siteAdminRouter from "./routes/siteAdmin.route.js";
import moviegoerRouter from "./routes/moviegoer.route.js";
import theaterAdminRouter from "./routes/theaterAdmin.route.js";

for (const key of ["MONGO_URI", "JWT_SECRET", "GOOGLE_CLIENT_ID", "CLIENT_URI"]) {
    if (!process.env[key]) {
        console.error(`Missing required environment variable: ${ key }`);
        process.exit(1);
    }
}

const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 3000;

app.disable("x-powered-by");
app.use(helmet());

const allowedOrigins = [
    process.env.CLIENT_URI,
    process.env.HOST_CLIENT_URI,
].filter(Boolean);

app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
}));

if (process.env.NODE_ENV === "development")
    app.use(morgan("dev"));
else
    app.use(morgan("common"));


app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));


app.use(cookieParser());

app.use("/api/auth", authRouter)
app.use("/api/site-admin", siteAdminRouter)
app.use("/api/moviegoer", moviegoerRouter)
app.use("/api/theater-admin", theaterAdminRouter)


app.use(notFound);
app.use(errorHandler);

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Server started`);
        console.log(`http://localhost:${ PORT }`);
    })
});
