import jwt from "jsonwebtoken";

const verifyAuthentication = (req, res, next) => {
  try {
    const authorizationHeader = req.headers["authorization"];
    const cookieToken = req.cookies?.token;
    const token = authorizationHeader?.startsWith("Bearer ")
      ? authorizationHeader.slice(7)
      : authorizationHeader || cookieToken;

    if (!token) {
      return res?.status(401).send({
        status: false,
        message: "Token is required",
      });
    }
    const isTokenVerify = jwt.verify(token, process.env.JWT_SECRET_KEY);
    req.user = isTokenVerify;

    return next();
  } catch (error) {
    console.log(`Token err: ${error}`);
    return res?.status(401).send({
      status: false,
      message: "Invalid or expired token",
    });
  }
};

export default verifyAuthentication;
