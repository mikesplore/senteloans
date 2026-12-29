import { redirect } from "next/navigation"

// Borrowers are onboarded by their loan officer, not self-registered.
export default function RegisterPage() {
  redirect("/")
}
