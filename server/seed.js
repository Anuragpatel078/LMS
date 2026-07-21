import 'dotenv/config'
import mongoose from 'mongoose'
import connectDB from './configs/mongodb.js'
import User from './models/User.js'
import Course from './models/Course.js'

const seedData = async () => {
  await connectDB()

  const educatorId = 'user_educator_demo'
  const studentId = 'user_student_demo'

  const educator = await User.findOneAndUpdate(
    { _id: educatorId },
    {
      _id: educatorId,
      name: 'Ava Carter',
      email: 'ava@example.com',
      imageUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
      enrolledCourses: [],
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  )

  await User.findOneAndUpdate(
    { _id: studentId },
    {
      _id: studentId,
      name: 'Noah Singh',
      email: 'noah@example.com',
      imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
      enrolledCourses: [],
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  )

  const courses = [
    {
      courseTitle: 'React for Beginners',
      courseDescription: 'Learn the fundamentals of modern React development with practical projects.',
      courseThumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=900&q=80',
      coursePrice: 49,
      discount: 10,
      isPublished: true,
      educator: educator._id,
      courseRatings: [{ userId: studentId, rating: 5 }],
      courseContent: [
        {
          chapterId: 'chapter-1',
          chapterOrder: 1,
          chapterTitle: 'Getting Started',
          chapterContent: [
            {
              lectureId: 'lecture-1',
              lectureTitle: 'Welcome to React',
              lectureDuration: 12,
              lectureUrl: 'https://example.com/lecture-1',
              isPreviewFree: true,
              lectureOrder: 1,
            },
            {
              lectureId: 'lecture-2',
              lectureTitle: 'Create Your First Component',
              lectureDuration: 15,
              lectureUrl: 'https://example.com/lecture-2',
              isPreviewFree: true,
              lectureOrder: 2,
            },
          ],
        },
      ],
      enrolledStudents: [studentId],
    },
    {
      courseTitle: 'Node.js Backend Development',
      courseDescription: 'Build robust APIs and backend services with Node.js and Express.',
      courseThumbnail: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?auto=format&fit=crop&w=900&q=80',
      coursePrice: 59,
      discount: 15,
      isPublished: true,
      educator: educator._id,
      courseRatings: [{ userId: studentId, rating: 4 }],
      courseContent: [
        {
          chapterId: 'chapter-2',
          chapterOrder: 1,
          chapterTitle: 'API Basics',
          chapterContent: [
            {
              lectureId: 'lecture-3',
              lectureTitle: 'Setting Up Express',
              lectureDuration: 20,
              lectureUrl: 'https://example.com/lecture-3',
              isPreviewFree: true,
              lectureOrder: 1,
            },
          ],
        },
      ],
      enrolledStudents: [studentId],
    },
    {
      courseTitle: 'Full Stack LMS Mastery',
      courseDescription: 'Create a complete learning management system with authentication, payments, and dashboards.',
      courseThumbnail: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
      coursePrice: 79,
      discount: 20,
      isPublished: true,
      educator: educator._id,
      courseRatings: [{ userId: studentId, rating: 5 }],
      courseContent: [
        {
          chapterId: 'chapter-3',
          chapterOrder: 1,
          chapterTitle: 'Project Structure',
          chapterContent: [
            {
              lectureId: 'lecture-4',
              lectureTitle: 'Planning the LMS App',
              lectureDuration: 18,
              lectureUrl: 'https://example.com/lecture-4',
              isPreviewFree: true,
              lectureOrder: 1,
            },
          ],
        },
      ],
      enrolledStudents: [studentId],
    },
  ]

  for (const courseData of courses) {
    await Course.findOneAndUpdate(
      { courseTitle: courseData.courseTitle },
      { $set: courseData },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    )
  }

  console.log('Dummy data seeded successfully.')
}

seedData()
  .catch((error) => {
    console.error('Seed failed:', error)
    process.exit(1)
  })
  .finally(() => {
    mongoose.disconnect()
  })
