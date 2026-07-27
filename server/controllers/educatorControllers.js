import { clerkClient, getAuth } from '@clerk/express'
import Course from '../models/Course.js'
import Purchase from '../models/purchase.js'
import User from '../models/User.js'
import { v2 as cloudinary } from 'cloudinary'

// update role to educator
export const updateRoleToEducator = async (req, res) => {
  try {
    const { userId } = getAuth(req)
    console.log('updateRoleToEducator: userId is', userId)
    if (!userId) {
      return res.json({ success: false, message: 'User ID is missing from request. Please log in again.' })
    }
    await clerkClient.users.updateUserMetadata(userId, {
      publicMetadata: {
        role: 'educator',
      },
    })
    res.json({ success: true, message: 'You can publish a course now' })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Add new Course
export const addCourse = async (req, res) => {
  try {
    const { courseData } = req.body
    const imageFile = req.file
    const { userId: educatorId } = getAuth(req)

    if (!imageFile) {
      return res.json({ success: false, message: 'thumbnail not attached' })
    }

    const parsedCourseData = await JSON.parse(courseData)
    parsedCourseData.educator = educatorId
    const newCourse = await Course.create(parsedCourseData)

    const imageUpload = await cloudinary.uploader.upload(imageFile.path)
    newCourse.courseThumbnail = imageUpload.secure_url
    await newCourse.save()
    res.json({ success: true, message: 'course Added' })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Get Educator Courses
export const getEducatorCourses = async (req, res) => {
  try {
    const { userId: educatorId } = getAuth(req)
    const courses = await Course.find({ educator: educatorId })
    res.json({ success: true, courses })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// Get Educator Dashboard Data (total earning, enrolled students, number of courses)
export const educatorDashboardData = async (req, res) => {
  try {
    const { userId: educatorId } = getAuth(req)
    const courses = await Course.find({ educator: educatorId })
    const totalCourses = courses.length
    const courseIds = courses.map((course) => course._id)

    const purchases = await Purchase.find({
      courseId: { $in: courseIds },
      status: 'completed',
    })
    const totalEarnings = purchases.reduce((sum, purchase) => sum + purchase.amount, 0)

    const enrolledStudentsData = []
    for (const course of courses) {
      const students = await User.find(
        {
          _id: { $in: course.enrolledStudents },
        },
        'name imageUrl',
      )

      students.forEach((student) => {
        enrolledStudentsData.push({
          courseTitle: course.courseTitle,
          student,
        })
      })
    }

    res.json({
      success: true,
      dashboardData: {
        totalEarnings,
        enrolledStudentsData,
        totalCourses,
      },
    })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// get enrolled students Data with purchase Data
export const getEnrolledStudentsData = async (req, res) => {
  try {
    const { userId: educatorId } = getAuth(req)
    const courses = await Course.find({ educator: educatorId })
    const courseIds = courses.map((course) => course._id)

    const purchases = await Purchase.find({
      courseId: { $in: courseIds },
      status: 'completed',
    })
      .populate('userId', 'name imageUrl')
      .populate('courseId', 'courseTitle')

    const enrolledStudents = purchases.map((purchase) => ({
      student: purchase.userId,
      courseTitle: purchase.courseId.courseTitle,
      purchaseDate: purchase.createdAt,
    }))

    res.json({ success: true, enrolledStudents })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}