import { NextAuthOptions, getServerSession } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { prisma } from "./prisma"
import bcrypt from "bcryptjs"

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email
          },
          include: {
            company: true
          }
        })

        if (!user) {
          return null
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.passwordHash
        )

        if (!isPasswordValid) {
          return null
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          accountType: user.accountType,
          companyId: user.companyId,
          companyName: user.company?.name,
          department: user.department ?? undefined,
          jobTitle: user.jobTitle ?? undefined,
          points: user.points
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
        token.accountType = user.accountType
        token.companyId = user.companyId
        token.companyName = user.companyName
        token.department = user.department
        token.jobTitle = user.jobTitle
        token.points = user.points
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string
        session.user.role = token.role as string
        session.user.accountType = token.accountType as string
        session.user.companyId = token.companyId as string
        session.user.companyName = token.companyName as string
        session.user.department = token.department as string | undefined
        session.user.jobTitle = token.jobTitle as string | undefined
        session.user.points = token.points as number | undefined
      }
      return session
    }
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt"
  },
  secret: process.env.NEXTAUTH_SECRET || "development-secret-change-in-production"
}

export async function auth() {
  return await getServerSession(authOptions)
}
