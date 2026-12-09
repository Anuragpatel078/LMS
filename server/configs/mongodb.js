import mongoose from "mongoose"

//connect to the MongoDB database
const connectDB = async () => {
 if (mongoose.connection.readyState >= 1) {
  return
 }

 mongoose.connection.on('connected', () => console.log('Database Connected'))

 const mongoUri = process.env.MONGODB_URI
 if (!mongoUri) {
  throw new Error('MONGODB_URI is not configured')
 }

 let uri = mongoUri
 try {
  const parsed = new URL(mongoUri)
  parsed.pathname = '/lms'
  uri = parsed.toString()
 } catch {
  const base = mongoUri.split('?')[0].replace(/\/[^/?]*$/, '')
  const query = mongoUri.includes('?') ? mongoUri.slice(mongoUri.indexOf('?')) : ''
  uri = `${base}/lms${query}`
 }

 await mongoose.connect(uri)
}
export default connectDB