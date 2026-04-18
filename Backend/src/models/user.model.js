import mongoose from "mongoose";
import bcrypt from "bcryptjs";

/*** User Schema ***/
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      default: null,
    },
    userName: String,
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      required: true,
      enum: ["admin", "user", "need_help", "can_help", "both"],
      default: "user",
    },
    address: {
      type: String,
      default: null,
    },
    location: {
      type: String,
      default: "",
      trim: true,
    },
    bio: {
      type: String,
      default: "",
      trim: true,
    },
    skills: {
      type: [String],
      default: [],
    },
    interests: {
      type: [String],
      default: [],
    },
    trustScore: {
      type: Number,
      default: 30,
      min: 0,
      max: 100,
    },
    badges: {
      type: [String],
      default: [],
    },
    contributions: {
      type: Number,
      default: 0,
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    collection: "users",
    timestamps: true,
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }
  if (!this.password) {
    throw new Error("Password is required");
  }
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.addBadgeIfQualified = function () {
  const nextBadges = new Set(this.badges || []);

  if (this.trustScore >= 45) nextBadges.add("Fast Responder");
  if (this.trustScore >= 65) nextBadges.add("Community Guide");
  if (this.trustScore >= 80) nextBadges.add("Top Mentor");
  if (this.contributions >= 10) nextBadges.add("Reliable Helper");

  this.badges = [...nextBadges];
};

const UserModal = mongoose.model("User", userSchema);
export default UserModal;
