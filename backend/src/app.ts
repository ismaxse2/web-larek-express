import path from "path";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { errors } from "celebrate";
import { DB_ADDRESS, ORIGIN_ALLOW, PORT } from "./config";
import productRouter from "./routes/product";
import orderRouter from "./routes/order";
import notFound from "./middlewares/not-found";
import errorHandler from "./middlewares/error-handler";
import { errorLogger, requestLogger } from "./middlewares/logger";

const app = express();
const port = Number(PORT);

app.use(
  cors({
    origin: ORIGIN_ALLOW,
  }),
);

app.use(express.json());
app.use(requestLogger);
app.use(express.static(path.join(__dirname, "public")));
app.use("/product", productRouter);
app.use("/order", orderRouter);
app.use(notFound);
app.use(errorLogger);
app.use(errors());
app.use(errorHandler);

mongoose
  .connect(DB_ADDRESS)
  .then(() => {
    console.log("Connected to MongoDB");

    app.listen(port, () => {
      console.log(`Server started on port ${port}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error);
  });
