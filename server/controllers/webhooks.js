import { Webhook } from 'svix'
import User from '../models/User.js'
import Stripe from 'stripe'
import Purchase from '../models/purchase.js'
import Course from '../models/Course.js'

// Api controller function to manage Clerk user with database
export const clerkWebhooks = async (req, res) => {
  try {
    if (!process.env.CLERK_WEBHOOK_SECRET) {
      throw new Error('CLERK_WEBHOOK_SECRET is not configured')
    }
    const rawBody = req.body.toString('utf8')
    const whook = new Webhook(process.env.CLERK_WEBHOOK_SECRET)
    const payload = whook.verify(rawBody, {
      'svix-id': req.headers['svix-id'],
      'svix-timestamp': req.headers['svix-timestamp'],
      'svix-signature': req.headers['svix-signature'],
    })

    const { data, type } = payload

    switch (type) {
      case 'user.created': {
        const userData = {
          _id: data.id,
          email: data.email_addresses[0].email_address,
          name: [data.first_name, data.last_name].filter(Boolean).join(' ') || data.username || data.email_addresses?.[0]?.email_address || 'User',
          imageUrl: data.image_url,
        }
        await User.create(userData)
        break
      }

      case 'user.updated': {
        const userData = {
          email: data.email_addresses?.[0]?.email_address || '',
          name: [data.first_name, data.last_name].filter(Boolean).join(' ') || data.username || data.email_addresses?.[0]?.email_address || 'User',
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

const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY is not configured')
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY)
}

const completePurchase = async (purchaseId) => {
  if (!purchaseId) return

  const purchaseData = await Purchase.findById(purchaseId)
  if (!purchaseData) return

  const userData = await User.findById(purchaseData.userId)
  const courseData = await Course.findById(purchaseData.courseId)

  if (!courseData || !userData) return

  if (!courseData.enrolledStudents.some((id) => id.toString() === userData._id)) {
    courseData.enrolledStudents.push(userData._id)
    await courseData.save()
  }

  if (!userData.enrolledCourses.some((id) => id.toString() === courseData._id.toString())) {
    userData.enrolledCourses.push(courseData._id)
    await userData.save()
  }

  purchaseData.status = 'completed'
  await purchaseData.save()
}

export const stripeWebhooks = async (request, response) => {
  try {
    const signature = request.headers['stripe-signature']
    if (!process.env.STRIPE_WEBHOOK_SECRET) {
      throw new Error('STRIPE_WEBHOOK_SECRET is not configured')
    }
    const stripeInstance = getStripe()
    const event = stripeInstance.webhooks.constructEvent(
      request.body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET,
    )

    switch (event.type) {
      case 'checkout.session.completed': {
        await completePurchase(event.data.object.metadata?.purchaseId)
        break
      }

      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object
        const session = await stripeInstance.checkout.sessions.list({
          payment_intent: paymentIntent.id,
        })
        await completePurchase(session.data[0]?.metadata?.purchaseId)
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
