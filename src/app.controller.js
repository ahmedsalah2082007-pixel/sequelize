import express from "express";
import { ValidationError, ForeignKeyConstraintError } from "sequelize";
import { connectDB } from "./DB/connection.js";
import "./DB/models/index.js";
import userRouter from "./modules/user/user.controller.js";
import postRouter from "./modules/post/post.controller.js";
import commentRouter from "./modules/comment/comment.controller.js";

const bootstrap = async () => {
  const app = express();
  const port = process.env.PORT || 3000;

  app.use(express.json());
  app.use((req, res, next) => {
    req.body ??= {};
    next();
  });

  await connectDB();

  app.use(["/users", "/user"], userRouter);
  app.use("/posts", postRouter);
  app.use("/comments", commentRouter);

  app.use((req, res) => res.status(404).json({ message: "Route not found" }));

  app.use((error, req, res, next) => {
    if (error instanceof ValidationError) {
      return res.status(400).json({ message: error.errors.map((e) => e.message) });
    }
    if (error.name === "AggregateError") {
      const message = error.errors.flatMap((e) => e.errors.errors.map((x) => x.message));
      return res.status(400).json({ message });
    }
    if (error instanceof ForeignKeyConstraintError) {
      return res.status(400).json({ message: "postId or userId does not exist." });
    }
    res.status(error.status || 500).json({ message: error.message });
  });

  app.listen(port, () => console.log(`Server is running on port ${port}`));
};

export default bootstrap;
