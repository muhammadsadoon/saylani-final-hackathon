import UserModal from "../models/user.model.js";

const adminOnly = async (req, res, next) => {
  const adminId = req.user?.id || req.params?.adminId;
  console.log(`Admin Id: ${adminId}`);

  try {
    // 400:
    if (!adminId) {
      return res?.status(400).send({
        status: false,
        message: "Admin id is required",
      });
    }

    // 404:
    const isAdminExist = await UserModal.findById(adminId);
    console.log(`Admin: ${isAdminExist}`);

    if (!isAdminExist) {
      return res?.status(404).send({
        status: false,
        message: "Admin not found",
      });
    }

    if (isAdminExist.role != "admin") {
      return res?.status(403).send({
        status: false,
        message: "You are not authorize to access this resource",
      });
    }

    // 200:
    return next();
  } catch (error) {
    console.log("Err in admin only middleware: ", error);
    return res?.status(500).send({
      status: false,
      message: "Internal server error",
    });
  }
};

export default adminOnly;
