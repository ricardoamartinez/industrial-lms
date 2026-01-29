import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const solutions = await prisma.solution.findMany({
    where: {
      problem: {
        machine: { companyId: session.user.companyId }
      }
    },
    include: {
      problem: {
        select: {
          id: true,
          title: true,
          machine: { select: { name: true } }
        }
      }
    },
    orderBy: { createdAt: "desc" }
  })

  return NextResponse.json(solutions)
}

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  
  // Verify the problem belongs to the user's company
  const problem = await prisma.problem.findUnique({
    where: { id: body.problemId },
    include: { machine: true }
  })
  if (!problem || problem.machine.companyId !== session.user.companyId) {
    return NextResponse.json({ error: "Invalid problem" }, { status: 400 })
  }
  
  const solution = await prisma.solution.create({
    data: {
      title: body.title,
      description: body.description,
      videoUrl: body.videoUrl || null,
      problemId: body.problemId,
      createdById: session.user.id
    }
  })

  return NextResponse.json(solution)
}
