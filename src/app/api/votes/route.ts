import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const solutionId = searchParams.get('solutionId')

  if (!solutionId) {
    return NextResponse.json({ error: "solutionId required" }, { status: 400 })
  }

  const [helpfulCount, notHelpfulCount, userVote] = await Promise.all([
    prisma.solutionVote.count({
      where: { solutionId, helpful: true }
    }),
    prisma.solutionVote.count({
      where: { solutionId, helpful: false }
    }),
    prisma.solutionVote.findUnique({
      where: { solutionId_userId: { solutionId, userId: session.user.id } }
    })
  ])

  return NextResponse.json({
    helpful: helpfulCount,
    notHelpful: notHelpfulCount,
    userVote: userVote?.helpful ?? null
  })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const { solutionId, helpful } = body

  if (!solutionId || helpful === undefined) {
    return NextResponse.json({ error: "solutionId and helpful required" }, { status: 400 })
  }

  // Check if user already voted
  const existing = await prisma.solutionVote.findUnique({
    where: { solutionId_userId: { solutionId, userId: session.user.id } }
  })

  if (existing) {
    if (existing.helpful === helpful) {
      // Same vote - remove it (toggle off)
      await prisma.solutionVote.delete({
        where: { id: existing.id }
      })
    } else {
      // Different vote - update it
      await prisma.solutionVote.update({
        where: { id: existing.id },
        data: { helpful }
      })
    }
  } else {
    // New vote
    await prisma.solutionVote.create({
      data: { solutionId, userId: session.user.id, helpful }
    })
  }

  return NextResponse.json({ success: true })
}
