import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"

export default async function AdminUsersPage() {
  const session = await auth()
  if (!session || session.user.role !== "ADMIN") redirect("/app")

  const [users, company] = await Promise.all([
    prisma.user.findMany({
      where: { companyId: session.user.companyId },
      orderBy: { name: "asc" }
    }),
    prisma.company.findUnique({ where: { id: session.user.companyId } })
  ])

  return (
    <div className="space-y-5 max-w-4xl">
      {/* Header */}
      <div className="pb-4 border-b border-zinc-900">
        <h1 className="text-xl font-bold text-zinc-100">Team Members</h1>
        <p className="text-[11px] text-zinc-500 mt-0.5">{company?.name} • {users.length} member{users.length !== 1 ? 's' : ''}</p>
      </div>

      {/* Table */}
      <div className="border border-zinc-900 rounded-lg bg-black overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-zinc-900">
              <th className="px-4 py-2.5 text-left text-[10px] font-medium text-zinc-500 uppercase tracking-wide">User</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-medium text-zinc-500 uppercase tracking-wide">Email</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-medium text-zinc-500 uppercase tracking-wide">Role</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-medium text-zinc-500 uppercase tracking-wide">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-zinc-950 transition-colors duration-75">
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-md bg-gradient-to-br from-sky-500/80 to-indigo-500/80 flex items-center justify-center text-[11px] font-bold text-white">
                      {user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                    </div>
                    <div>
                      <div className="text-[13px] font-medium text-zinc-200">{user.name}</div>
                      {user.id === session.user.id && (
                        <span className="text-[10px] text-sky-400">You</span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-2.5 text-[12px] text-zinc-400">{user.email}</td>
                <td className="px-4 py-2.5">
                  <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded ${
                    user.role === 'ADMIN' 
                      ? 'bg-violet-500/15 text-violet-400' 
                      : 'bg-zinc-700/50 text-zinc-400'
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-[11px] text-zinc-500 font-mono">
                  {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Invite Card */}
      <div className="border border-zinc-900 rounded-lg bg-black p-4">
        <h2 className="text-[14px] font-semibold text-zinc-200 mb-1">Invite Team Members</h2>
        <p className="text-[11px] text-zinc-500 mb-3">
          Share this signup link with your team to invite them.
        </p>
        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={`/signup?company=${company?.slug}`}
            className="flex-1 px-3 py-1.5 text-[12px] rounded-md border border-zinc-900 bg-black text-zinc-400 font-mono"
          />
          <button className="px-3 py-1.5 text-[12px] font-medium text-white bg-sky-600 hover:bg-sky-500 rounded transition-colors">
            Copy
          </button>
        </div>
      </div>
    </div>
  )
}
