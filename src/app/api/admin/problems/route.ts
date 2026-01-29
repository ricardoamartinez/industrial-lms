import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const problems = await prisma.problem.findMany({
    where: {
      machine: { companyId: session.user.companyId }
    },
    include: {
      machine: { select: { id: true, name: true } }
    },
    orderBy: { createdAt: "desc" }
  })

  return NextResponse.json(problems)
}

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  
  // Verify the machine belongs to the user's company
  const machine = await prisma.machine.findUnique({ where: { id: body.machineId } })
  if (!machine || machine.companyId !== session.user.companyId) {
    return NextResponse.json({ error: "Invalid machine" }, { status: 400 })
  }
  
  const problem = await prisma.problem.create({
    data: {
      title: body.title,
      description: body.description,
      severity: body.severity || "medium",
      status: body.status || "open",
      machineId: body.machineId
    }
  })

  return NextResponse.json(problem)
}
