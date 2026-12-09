import { clerkClient, getAuth } from '@clerk/express'

// Middleware (protect Educator Routes)
const protectEducator = async (req, res, next) => {
  try {
    const { userId } = getAuth(req)
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized Access' })
    }
    const response = await clerkClient.users.getUser(userId)

    if (response.publicMetadata.role !== 'educator') {
      return res.json({ success: false, message: 'Unauthorized Access' })
    }

    next()
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

export { protectEducator }