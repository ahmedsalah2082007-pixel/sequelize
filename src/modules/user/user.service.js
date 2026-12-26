import { User } from "../../DB/models/index.js";

export const signup = async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: "name, email and password are required." });
  }

  if (await User.findOne({ where: { email } })) {
    return res.status(409).json({ message: "Email already exists." });
  }

  const user = User.build({ name, email, password, role });
  await user.save();
  res.status(201).json({ message: "User added successfully." });
};

export const createOrUpdate = async (req, res) => {
  const id = Number(req.params.id);
  const { email } = req.body;

  if (email) {
    const owner = await User.findOne({ where: { email } });
    if (owner && owner.id !== id) {
      return res.status(409).json({ message: "Email already exists." });
    }
  }

  await User.upsert({ ...req.body, id }, { validate: false });
  res.json({ message: "User created or updated successfully" });
};

export const getByEmail = async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ message: "email is required." });

  const user = await User.findOne({
    where: { email },
    attributes: { exclude: ["password"] },
  });
  if (!user) return res.status(404).json({ message: "no user found" });
  res.json({ user });
};

export const getById = async (req, res) => {
  const user = await User.findByPk(req.params.id, {
    attributes: { exclude: ["role", "password"] },
  });
  if (!user) return res.status(404).json({ message: "no user found" });
  res.json(user);
};
