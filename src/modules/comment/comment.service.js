import { Op } from "sequelize";
import { User, Post, Comment } from "../../DB/models/index.js";

export const createBulk = async (req, res) => {
  const { comments } = req.body;
  if (!Array.isArray(comments) || !comments.length) {
    return res.status(400).json({ message: "comments array is required." });
  }

  await Comment.bulkCreate(comments, { validate: true });
  res.status(201).json({ message: "comments created." });
};

export const updateComment = async (req, res) => {
  const { userId, content } = req.body;
  const comment = await Comment.findByPk(req.params.commentId);
  if (!comment) return res.status(404).json({ message: "comment not found." });

  if (comment.userId !== Number(userId)) {
    return res.status(403).json({ message: "You are not authorized to update this comment." });
  }
  if (!content) return res.status(400).json({ message: "content is required." });

  await comment.update({ content });
  res.json({ message: "Comment updated." });
};

export const findOrCreate = async (req, res) => {
  const { postId, userId, content } = req.body;
  if (!postId || !userId || !content) {
    return res.status(400).json({ message: "postId, userId and content are required." });
  }

  const [comment, created] = await Comment.findOrCreate({
    where: { postId, userId, content },
  });
  res.status(created ? 201 : 200).json({ comment, created });
};

export const search = async (req, res) => {
  const { word } = req.query;
  if (!word) return res.status(400).json({ message: "word is required." });

  const { count, rows } = await Comment.findAndCountAll({
    where: { content: { [Op.like]: `%${word}%` } },
  });
  if (!count) return res.status(404).json({ message: "no comments found." });
  res.json({ count, comments: rows });
};

export const newest = async (req, res) => {
  const comments = await Comment.findAll({
    where: { postId: req.params.postId },
    attributes: ["id", "content", "createdAt"],
    order: [["createdAt", "DESC"], ["id", "DESC"]],
    limit: 3,
  });
  res.json(comments);
};

export const getDetails = async (req, res) => {
  const comment = await Comment.findByPk(req.params.id, {
    attributes: ["id", "content"],
    include: [
      { model: User, attributes: ["id", "name", "email"] },
      { model: Post, attributes: ["id", "title", "content"] },
    ],
  });
  if (!comment) return res.status(404).json({ message: "no comment found" });
  res.json(comment);
};
