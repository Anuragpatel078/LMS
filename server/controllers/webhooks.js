import {webhook} from "svix"
import User from "../model/User.js"

//Api controller function to Manage clerk User with database

export const clerkWebhooks=async(req,res)=>{
 try{
  const whook =new webhook(process.env.CLERK_WEBHOOK_SECRECT)
  await whook.verify(JSON.stringify(req.body),{
   "svix-id":req.headers["svix-id"],
   "svix-timestamp":req.headers["svix-timestamp"],
   "svix-signature":req.headers["svix-signature"]
  })
  const {data,type}=req.body
  switch(type){
   case 'user.created':{
    const userData={
     _id:data.id,
     email:data.email_address[0].email_address,
     name:data.first_name+" "+ data.last_name,
     imageUrl:data.image_url,
    }
    await User.create(userData)
    res.json({})
    break;
   }
   case 'user.updated':{
    const userData={
     _id:data.id,
     email:data.email_address[0].email_address,
     name:data.first_name+" "+data.last_name,
     imageUrl:data.image_url,
    }
   }

    break;
    default:
     break;
  }
 }
 catch(error){

 }

}