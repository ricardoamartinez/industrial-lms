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

  const progress = await prisma.trainingProgress.findUnique({
    where: { userId_solutionId: { userId: session.user.id, solutionId } }
  })

  return NextResponse.json(progress || { status: 'not_started' })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const { solutionId, status, timeSpent, quizScore } = body

  if (!solutionId) {
    return NextResponse.json({ error: "solutionId required" }, { status: 400 })
  }

  const data: Record<string, unknown> = {}
  if (status) data.status = status
  if (timeSpent) data.timeSpent = timeSpent
  if (quizScore !== undefined) data.quizScore = quizScore
  if (status === 'completed') data.completedAt = new Date()

  const progress = await prisma.trainingProgress.upsert({
    where: { userId_solutionId: { userId: session.user.id, solutionId } },
    update: data,
    create: {
      userId: session.user.id,
      solutionId,
      status: status || 'in_progress',
      completedAt: status === 'completed' ? new Date() : null
    }
  })

  return NextResponse.json(progress)
}
