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

  const comments = await prisma.comment.findMany({
    where: { 
      solutionId,
      parentId: null // Only top-level comments
    },
    include: {
      user: { select: { id: true, name: true, role: true } },
      replies: {
        include: {
          user: { select: { id: true, name: true, role: true } }
        },
        orderBy: { createdAt: 'asc' }
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  return NextResponse.json(comments)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const { solutionId, content, parentId } = body

  if (!solutionId || !content?.trim()) {
    return NextResponse.json({ error: "solutionId and content required" }, { status: 400 })
  }

  // Verify the solution exists and belongs to the user's company
  const solution = await prisma.solution.findUnique({
    where: { id: solutionId },
    include: { problem: { include: { machine: true } } }
  })

  if (!solution || solution.problem.machine.companyId !== session.user.companyId) {
    return NextResponse.json({ error: "Solution not found" }, { status: 404 })
  }

  const comment = await prisma.comment.create({
    data: {
      content: content.trim(),
      solutionId,
      userId: session.user.id,
      parentId: parentId || null
    },
    include: {
      user: { select: { id: true, name: true, role: true } },
      replies: {
        include: {
          user: { select: { id: true, name: true, role: true } }
        }
      }
    }
  })

  return NextResponse.json(comment)
}

export async function DELETE(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: "Comment id required" }, { status: 400 })
  }

  const comment = await prisma.comment.findUnique({
    where: { id }
  })

  if (!comment) {
    return NextResponse.json({ error: "Comment not found" }, { status: 404 })
  }

  // Only allow deletion by the comment author or admin
  if (comment.userId !== session.user.id && session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }

  await prisma.comment.delete({ where: { id } })

  return NextResponse.json({ success: true })
}
