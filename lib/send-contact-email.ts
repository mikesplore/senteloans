"use server"

import { Resend } from "resend"
import { z } from "zod"

interface ContactFormData {
  name: string
  email: string
  company: string
  subject: string
  message: string
  inquiryType: string
}

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Valid email address is required").max(160),
  company: z.string().trim().max(160).optional().default(""),
  subject: z.string().trim().max(200).optional().default(""),
  message: z.string().trim().min(1, "Message is required").max(5000),
  inquiryType: z.string().trim().max(100).optional().default(""),
})

export async function sendContactEmail(data: ContactFormData) {
  try {
    const parsed = contactSchema.safeParse(data)
    if (!parsed.success) {
      return { success: false, message: "Please check your contact details and try again." }
    }

    const RESEND_API_KEY = process.env.RESEND_API_KEY
    const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "Star Value <onboarding@resend.dev>"
    const CONTACT_EMAIL = process.env.CONTACT_EMAIL || "info@senteloans.com"

    if (!RESEND_API_KEY) {
      console.error("Resend API key not configured")
      return { success: false, message: "Email service not configured" }
    }

    const clean = parsed.data
    const emailBody = [
      "New Contact Form Submission:",
      "",
      `Name: ${clean.name}`,
      `Email: ${clean.email}`,
      `Company: ${clean.company || "Not provided"}`,
      `Inquiry Type: ${clean.inquiryType || "Not specified"}`,
      "",
      "Message:",
      clean.message,
      "",
      "This is an automated notification.",
    ].join("\n")

    const resend = new Resend(RESEND_API_KEY)
    const { error } = await resend.emails.send({
      from: RESEND_FROM_EMAIL,
      to: [CONTACT_EMAIL],
      replyTo: clean.email,
      subject: clean.subject || "New Contact Form Submission",
      text: emailBody,
    })

    if (error) {
      console.error("Resend API error:", error)
      return { success: false, message: "Failed to send your message. Please try again later." }
    }

    return { success: true, message: "Your message has been sent successfully!" }
  } catch (error) {
    console.error("Error sending contact email:", error)
    return { success: false, message: "An error occurred while sending your message. Please try again later." }
  }
}
