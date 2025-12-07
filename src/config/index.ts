import dotenv from 'dotenv'
import path from 'path'
dotenv.config({path:path.join(process.cwd(),'.env')})

const confing={
    conection_str:process.env.Connet_str,
    port:process.env.PORT,
    secret:process.env.JWT_SECRET
}
   
export default confing