import { User, Post, Comment } from "../../DB/models/index.js";
import { sequelize } from "../../DB/connection.js";

export const createPost = async (req, res) => {
  const { title, content, userId } = req.body;
  const post = new Post({ title, content, userId });
  await post.save();
  res.status(201).json({ message: "Post created successfully." });
};

export const deletePost = async (req, res) => {
  const post = await Post.findByPk(req.params.postId);
  if (!post) return res.status(404).json({ message: "Post not found." });

  if (post.userId !== Number(req.body.userId)) {
    return res.status(403).json({ message: "You are not authorized to delete this post." });
  }

  await post.destroy(); 
  res.json({ message: "Post deleted." });
};

export const getDetails = async (req, res) => {
  const posts = await Post.findAll({
    attributes: ["id", "title"],
    include: [
      { model: User, attributes: ["id", "name"] },
      { model: Comment, attributes: ["id", "content"] },
    ],
  });
  res.json(posts);
};

export const getCommentCount = async (req, res) => {
  const posts = await Post.findAll({
    attributes: [
      "id",
      "title",
      [sequelize.fn("COUNT", sequelize.col("comments.id")), "commentCount"],
    ],
    include: [{ model: Comment, attributes: [] }],
    group: ["post.id"],
  });
  res.json(posts);
};
