import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const session = await auth()
  
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const machines = await prisma.machine.findMany({
    where: { companyId: session.user.companyId },
    orderBy: { name: "asc" }
  })

  return NextResponse.json(machines)
}

export async function POST(request: Request) {
  const session = await auth()
  
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  
  const machine = await prisma.machine.create({
    data: {
      name: body.name,
      description: body.description,
      imageUrl: body.imageUrl || null,
      manufacturer: body.manufacturer || null,
      model: body.model || null,
      serialNumber: body.serialNumber || null,
      location: body.location || null,
      status: body.status || "operational",
      companyId: session.user.companyId
    }
  })

  return NextResponse.json(machine)
}
