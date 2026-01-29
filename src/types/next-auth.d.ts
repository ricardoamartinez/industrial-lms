import "next-auth"
import "next-auth/jwt"

declare module "next-auth" {
  interface User {
    id: string
    role: string
    accountType: string  // LEARNER or EXPERT
    companyId: string
    companyName?: string
    department?: string
    jobTitle?: string
    points?: number
  }

  interface Session {
    user: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
      role: string
      accountType: string  // LEARNER or EXPERT
      companyId: string
      companyName?: string
      department?: string
      jobTitle?: string
      points?: number
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string
    accountType?: string
    companyId?: string
    companyName?: string
    department?: string
    jobTitle?: string
    points?: number
  }
}
