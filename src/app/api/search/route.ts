import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q')?.toLowerCase() || ''

  if (!q || q.length < 2) {
    return NextResponse.json({ videos: [], machines: [], problems: [], solutions: [] })
  }

  const companyId = session.user.companyId

  const [videos, machines, problems, solutions] = await Promise.all([
    // Search videos (solutions with videoUrl) - FIRST for video-centric
    prisma.solution.findMany({
      where: {
        problem: {
          machine: { companyId }
        },
        videoUrl: { not: null },
        OR: [
          { title: { contains: q } },
          { description: { contains: q } }
        ]
      },
      select: {
        id: true,
        title: true,
        videoUrl: true,
        problemId: true,
        problem: {
          select: {
            title: true,
            severity: true,
            machine: { select: { name: true } }
          }
        }
      },
      take: 6
    }),

    // Search machines
    prisma.machine.findMany({
      where: {
        companyId,
        OR: [
          { name: { contains: q } },
          { description: { contains: q } },
          { manufacturer: { contains: q } },
          { model: { contains: q } },
          { location: { contains: q } }
        ]
      },
      select: {
        id: true,
        name: true,
        manufacturer: true,
        location: true,
        status: true,
        imageUrl: true
      },
      take: 5
    }),

    // Search problems
    prisma.problem.findMany({
      where: {
        machine: { companyId },
        OR: [
          { title: { contains: q } },
          { description: { contains: q } }
        ]
      },
      select: {
        id: true,
        title: true,
        severity: true,
        status: true,
        machine: {
          select: { name: true }
        }
      },
      take: 5
    }),

    // Search solutions (non-video)
    prisma.solution.findMany({
      where: {
        problem: {
          machine: { companyId }
        },
        videoUrl: null,
        OR: [
          { title: { contains: q } },
          { description: { contains: q } }
        ]
      },
      select: {
        id: true,
        title: true,
        problemId: true,
        problem: {
          select: {
            title: true,
            machine: { select: { name: true } }
          }
        }
      },
      take: 5
    })
  ])

  return NextResponse.json({ videos, machines, problems, solutions })
}
