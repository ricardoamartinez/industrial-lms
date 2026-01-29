import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  const body = await request.json()
  
  const existing = await prisma.solution.findUnique({
    where: { id },
    include: { problem: { include: { machine: true } } }
  })
  if (!existing || existing.problem.machine.companyId !== session.user.companyId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const solution = await prisma.solution.update({
    where: { id },
    data: {
      title: body.title,
      description: body.description,
      videoUrl: body.videoUrl || null,
      problemId: body.problemId
    }
  })

  return NextResponse.json(solution)
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params
  
  const existing = await prisma.solution.findUnique({
    where: { id },
    include: { problem: { include: { machine: true } } }
  })
  if (!existing || existing.problem.machine.companyId !== session.user.companyId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  await prisma.solution.delete({ where: { id } })

  return NextResponse.json({ success: true })
}
