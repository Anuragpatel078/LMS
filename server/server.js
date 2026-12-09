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

const app = express()

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.use(cors({
  origin: allowedOrigins.length
    ? (origin, callback) => !origin || allowedOrigins.includes(origin)
      ? callback(null, true)
      : callback(new Error('Origin not allowed'))
    : true,
}))

app.post('/stripe', express.raw({ type: 'application/json' }), stripeWebhooks)
app.post('/clerk', express.raw({ type: 'application/json' }), clerkWebhooks)

app.use(express.json())
if (process.env.CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY) {
  app.use(clerkMiddleware())
}

app.get('/', (req, res) => res.json({
  success: true,
  message: 'API working',
  databaseConnected: !!process.env.MONGODB_URI,
}))

app.use('/api/educator', educatorRouter)
app.use('/api/course', courseRouter)
app.use('/api/user', userRouter)

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }))

app.use((error, req, res, next) => {
  console.error(error)
  res.status(error.status || 500).json({ success: false, message: error.message || 'Server error' })
})

const initialize = async () => {
  if (process.env.MONGODB_URI) {
    await connectDB()
  } else {
    console.warn('MONGODB_URI is not configured')
  }

  if (process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_API_SECRET) {
    await connectCloudinary()
  }
}

await initialize().catch((error) => {
  console.error('Server initialization failed:', error.message)
})

const PORT = process.env.PORT || 5000

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
  })
}

export default app