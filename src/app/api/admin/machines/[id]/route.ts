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
  
  // Verify the machine belongs to the user's company
  const existing = await prisma.machine.findUnique({ where: { id } })
  if (!existing || existing.companyId !== session.user.companyId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  const machine = await prisma.machine.update({
    where: { id },
    data: {
      name: body.name,
      description: body.description,
      imageUrl: body.imageUrl || null,
      manufacturer: body.manufacturer || null,
      model: body.model || null,
      serialNumber: body.serialNumber || null,
      location: body.location || null,
      status: body.status || "operational"
    }
  })

  return NextResponse.json(machine)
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
  
  // Verify the machine belongs to the user's company
  const existing = await prisma.machine.findUnique({ where: { id } })
  if (!existing || existing.companyId !== session.user.companyId) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  await prisma.machine.delete({ where: { id } })

  return NextResponse.json({ success: true })
}
