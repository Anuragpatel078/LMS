import { Webhook } from 'svix'
import User from '../models/User.js'
import Stripe from 'stripe'
import Purchase from '../models/purchase.js'
import Course from '../models/Course.js'

// Api controller function to manage Clerk user with database
export const clerkWebhooks = async (req, res) => {
  try {
    const whook = new Webhook(process.env.CLERK_WEBHOOK_SECRET)
    whook.verify(JSON.stringify(req.body), {
      'svix-id': req.headers['svix-id'],
      'svix-timestamp': req.headers['svix-timestamp'],
      'svix-signature': req.headers['svix-signature'],
    })

    const { data, type } = req.body

    switch (type) {
      case 'user.created': {
        const userData = {
          _id: data.id,
          email: data.email_addresses[0].email_address,
          name: `${data.first_name} ${data.last_name}`,
          imageUrl: data.image_url,
        }
        await User.create(userData)
        break
      }

      case 'user.updated': {
        const userData = {
          email: data.email_addresses[0].email_address,
          name: `${data.first_name} ${data.last_name}`,
          imageUrl: data.image_url,
        }
        await User.findByIdAndUpdate(data.id, userData)
        break
      }

      case 'user.deleted': {
        await User.findByIdAndDelete(data.id)
        break
      }

      default:
        break
    }

    res.json({ success: true })
  } catch (error) {
    res.status(400).json({ success: false, message: error.message })
  }
}

const stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY)

export const stripeWebhooks = async (request, response) => {
  try {
    const signature = request.headers['stripe-signature']
    const event = stripeInstance.webhooks.constructEvent(
      request.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET,
    )

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object
        const session = await stripeInstance.checkout.sessions.list({
          payment_intent: paymentIntent.id,
        })

        const purchaseId = session.data[0]?.metadata?.purchaseId
        if (!purchaseId) {
          return response.json({ received: true })
        }

        const purchaseData = await Purchase.findById(purchaseId)
        if (!purchaseData) {
          return response.json({ received: true })
        }

        const userData = await User.findById(purchaseData.userId)
        const courseData = await Course.findById(purchaseData.courseId.toString())

        if (courseData && userData) {
          if (!courseData.enrolledStudents.includes(userData._id)) {
            courseData.enrolledStudents.push(userData._id)
            await courseData.save()
          }

          if (!userData.enrolledCourses.includes(courseData._id)) {
            userData.enrolledCourses.push(courseData._id)
            await userData.save()
          }

          purchaseData.status = 'completed'
          await purchaseData.save()
        }

        break
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object
        const session = await stripeInstance.checkout.sessions.list({
          payment_intent: paymentIntent.id,
        })

        const purchaseId = session.data[0]?.metadata?.purchaseId
        if (!purchaseId) {
          return response.json({ received: true })
        }

        const purchaseData = await Purchase.findById(purchaseId)
        if (purchaseData) {
          purchaseData.status = 'failed'
          await purchaseData.save()
        }

        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    response.json({ received: true })
  } catch (error) {
    response.status(400).send(`webhook Error: ${error.message}`)
  }
}
