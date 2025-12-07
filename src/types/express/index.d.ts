// import { JwtPayload } from "jsonwebtoken";


// declare global {
//   namespace Express {
//     interface Request {
//       user?: JwtPayload;
//     }
//   }
// }

// import { JwtPayload } from "jsonwebtoken";

// declare global {
//   namespace Express {
//     interface Request {
//       user?: JwtPayload & { id: number; role: string };
//     }
//   }
// }
import { JwtPayload } from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload & {
        id: number;
        role: string;
        name?: string;
      };
    }
  }
}
