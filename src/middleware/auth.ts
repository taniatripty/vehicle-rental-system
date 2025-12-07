// import { NextFunction, Request, Response } from "express";
// import jwt, { JwtPayload, TokenExpiredError } from "jsonwebtoken";
// import confing from "../config";

// const auth = (...roles: string[]) => {
//   return (req: Request, res: Response, next: NextFunction) => {
//     try {
//       const authHeader = req.headers.authorization;

//       if (!authHeader) {
//         return res.status(401).json({
//           success: false,
//           message: "No token provided",
//         });
//       }

//       const token = authHeader.startsWith("Bearer ")
//         ? authHeader.split(" ")[1]
//         : authHeader;

//       const decoded = jwt.verify(
//         token,
//         confing.secret as string
//       ) as JwtPayload;

//       req.user = decoded;

//       if (roles.length && !roles.includes(decoded.role)) {
//         return res.status(403).json({
//           success: false,
//           message: "Unauthorized (Admin only)",
//         });
//       }

//       next();
//     } catch (err: any) {
//       if (err instanceof TokenExpiredError) {
//         return res.status(401).json({ message: "Token expired" });
//       }
//       return res.status(401).json({ message: "Invalid token" });
//     }
//   };
// };

// export default auth;


import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import confing from "../config";


const auth = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = req.headers.authorization;

      if (!token) {
        return res.status(401).json({ message: "you are not allowed" });
      }

      // Verify token
      const decoded = jwt.verify(
        token,
        confing.secret as string
      ) as JwtPayload & {
        id: number;
        role: string;
        email: string;
      };

      req.user = {
        id: decoded.id,
        role: decoded.role,
        email: decoded.email,
      };

      // Role check
      if (roles.length && !roles.includes(decoded.role)) {
        return res.status(403).json({ error: "unauthorized" });
      }

      next();
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  };
};

export default auth;
