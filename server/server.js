import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import connectDB from './configs/mongodb.js'
import { clerkWebhooks, stripeWebhooks } from './controllers/webhooks.js'
import { clerkMiddleware } from '@clerk/express'
import educatorRouter from './routes/educatorRoutes.js'
import courseRouter from './routes/courseRoute.js'
import connectCloudinary from './configs/cloudinary.js'
import userRouter from './routes/userRoutes.js'

//initialize Express
const app=express()

//connect to database
await connectDB()
await connectCloudinary()

//middlewares
app.use(cors())
app.use(clerkMiddleware())

// Database connection middleware
app.use(async (req, res, next) => {
 try {
  await connectDB()
  next()
 } catch (error) {
  console.error("Database connection failed:", error)
  res.status(500).json({ success: false, message: "Database connection failed", error: error.message })
 }
})

//Routes
app.get('/',(req,res)=>res.send("API working"))
app.post('/clerk',express.json(),clerkWebhooks)
app.use('/api/educator',express.json(),educatorRouter)
app.use('/api/course',express.json(),courseRouter)
app.use('/api/user',express.json(),userRouter)
app.post('/stripe',express.raw({type:'application/json'}),stripeWebhooks)



//port
const PORT=process.env.PORT || 5000

if (!process.env.VERCEL) {
 app.listen(PORT,()=>{
  console.log(`server is running on port ${PORT}`)
 })
}

export default app