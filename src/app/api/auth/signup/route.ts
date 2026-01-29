import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function POST(request: NextRequest) {
  try {
    const { 
      name, 
      email, 
      password, 
      companyId, 
      newCompanyName,
      accountType = "LEARNER",
      department,
      jobTitle
    } = await request.json()

    // Validate account type
    if (!["LEARNER", "EXPERT"].includes(accountType)) {
      return NextResponse.json({ error: "Invalid account type" }, { status: 400 })
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 })
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12)

    let finalCompanyId = companyId

    // Create new company if requested
    if (newCompanyName) {
      const slug = newCompanyName.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")
      const company = await prisma.company.create({
        data: {
          name: newCompanyName,
          slug
        }
      })
      finalCompanyId = company.id
    }

    // Create user with account type
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        companyId: finalCompanyId,
        role: "USER",
        accountType,
        department: department || null,
        jobTitle: jobTitle || null,
        points: 0,
        streak: 0
      }
    })

    // If expert, create expert profile
    if (accountType === "EXPERT") {
      await prisma.expertProfile.create({
        data: {
          userId: user.id,
          title: jobTitle || "Expert",
          expertise: "[]", // Empty JSON array
          yearsExperience: 0,
          isVerified: false,
          rating: 0,
          totalRatings: 0,
          totalStudents: 0
        }
      })
    }

    return NextResponse.json({ 
      message: "User created successfully",
      userId: user.id,
      accountType
    }, { status: 201 })

  } catch (error) {
    console.error("Signup error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
