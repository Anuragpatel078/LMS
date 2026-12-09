import { getAuth } from '@clerk/express'
import User from '../models/User.js'
import Purchase from '../models/purchase.js'
import Course from '../models/Course.js'
import { CourseProgress } from '../models/CourseProgress.js'
import Stripe from 'stripe'

const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY is not configured')
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY)
}

export const getUserData = async (req, res) => {
  try {
    const { userId } = getAuth(req)
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' })
    }

    const user = await User.findById(userId).populate('enrolledCourses')
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    res.json({ success: true, user })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

export const userEnrolledCourses = async (req, res) => {
  try {
    const { userId } = getAuth(req)
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' })
    }

    const user = await User.findById(userId).populate('enrolledCourses')
    res.json({ success: true, enrolledCourses: user?.enrolledCourses || [] })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

export const purchaseCourse = async (req, res) => {
  try {
    const { courseId } = req.body
    const { userId } = getAuth(req)
    const origin = req.headers.origin || process.env.CLIENT_URL || 'http://localhost:5173'

    if (!userId || !courseId) {
      return res.status(400).json({ success: false, message: 'Invalid request data' })
    }

    const userData = await User.findById(userId)
    const courseData = await Course.findById(courseId)

    if (!userData || !courseData) {
      return res.status(404).json({ success: false, message: 'Data not found' })
    }

    const hasAlreadyPurchased = userData.enrolledCourses.some((item) => item.toString() === courseId)
    if (hasAlreadyPurchased) {
      return res.json({ success: false, message: 'Course already purchased' })
    }

    const discountedPrice = courseData.coursePrice - (courseData.discount * courseData.coursePrice) / 100
    const amount = Number(discountedPrice.toFixed(2))

    const newPurchase = await Purchase.create({
      courseId: courseData._id,
      userId,
      amount,
    })

    const currency = (process.env.CURRENCY || 'USD').toLowerCase()
    const session = await getStripe().checkout.sessions.create({
      success_url: `${origin}/my-enrollments`,
      cancel_url: `${origin}/`,
      line_items: [
        {
          price_data: {
            currency,
            product_data: {
              name: courseData.courseTitle,
            },
            unit_amount: Math.round(amount * 100),
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      metadata: {
        purchaseId: newPurchase._id.toString(),
      },
    })

    res.json({ success: true, session_url: session.url })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

export const updateUserCourseProgress = async (req, res) => {
  try {
    const { userId } = getAuth(req)
    const { courseId, lectureId } = req.body

    if (!userId || !courseId || !lectureId) {
      return res.status(400).json({ success: false, message: 'Invalid progress data' })
    }

    let progressData = await CourseProgress.findOne({ userId, courseId })

    if (progressData) {
      if (progressData.lectureCompleted.includes(lectureId)) {
        return res.json({ success: true, message: 'Lecture already completed' })
      }

      progressData.lectureCompleted.push(lectureId)
      await progressData.save()
    } else {
      progressData = await CourseProgress.create({
        userId,
        courseId,
        lectureCompleted: [lectureId],
      })
    }

    res.json({ success: true, message: 'Progress updated', progressData })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

export const getUserCourseProgress = async (req, res) => {
  try {
    const { userId } = getAuth(req)
    const { courseId } = req.body

    if (!userId || !courseId) {
      return res.status(400).json({ success: false, message: 'Invalid request data' })
    }

    const progressData = await CourseProgress.findOne({ userId, courseId })
    res.json({ success: true, progressData })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

export const addUserRating = async (req, res) => {
  try {
    const { userId } = getAuth(req)
    const { courseId, rating } = req.body

    if (!courseId || !userId || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Invalid details' })
    }

    const course = await Course.findById(courseId)
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' })
    }

    const user = await User.findById(userId)
    if (!user || !user.enrolledCourses.some((item) => item.toString() === courseId)) {
      return res.status(403).json({ success: false, message: 'User has not purchased this course.' })
    }

    const existingRatingIndex = course.courseRatings.findIndex((entry) => entry.userId === userId)
    if (existingRatingIndex > -1) {
      course.courseRatings[existingRatingIndex].rating = rating
    } else {
      course.courseRatings.push({ userId, rating })
    }

    await course.save()
    return res.json({ success: true, message: 'Rating added' })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
}