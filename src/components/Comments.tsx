"use client"

import { useState, useEffect } from "react"

interface User { id: string; name: string; role: string }
interface Comment { id: string; content: string; createdAt: string; user: User; replies: Comment[] }
interface CommentsProps { solutionId: string; currentUserId: string }

export default function Comments({ solutionId, currentUserId }: CommentsProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState("")
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState("")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => { fetchComments() }, [solutionId])

  const fetchComments = async () => {
    try {
      const res = await fetch(`/api/comments?solutionId=${solutionId}`)
      if (res.ok) setComments(await res.json())
    } finally { setLoading(false) }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ solutionId, content: newComment })
      })
      if (res.ok) { setNewComment(""); fetchComments() }
    } finally { setSubmitting(false) }
  }

  const handleReply = async (parentId: string) => {
    if (!replyContent.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ solutionId, content: replyContent, parentId })
      })
      if (res.ok) { setReplyContent(""); setReplyTo(null); fetchComments() }
    } finally { setSubmitting(false) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this comment?')) return
    const res = await fetch(`/api/comments?id=${id}`, { method: 'DELETE' })
    if (res.ok) fetchComments()
  }

  const formatTime = (date: string) => {
    const d = new Date(date)
    const now = new Date()
    const diff = (now.getTime() - d.getTime()) / 1000
    if (diff < 60) return 'just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const CommentItem = ({ comment, isReply = false }: { comment: Comment; isReply?: boolean }) => (
    <div className={`${isReply ? 'ml-6 border-l border-zinc-900 pl-3' : ''}`}>
      <div className="flex items-start gap-2.5 py-2.5">
        <div className="w-7 h-7 rounded-md bg-gradient-to-br from-sky-500/80 to-indigo-500/80 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
          {comment.user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[12px] font-medium text-zinc-200">{comment.user.name}</span>
            {comment.user.role === 'ADMIN' && (
              <span className="px-1 py-0.5 text-[8px] font-bold bg-violet-500/15 text-violet-400 rounded">ADMIN</span>
            )}
            <span className="text-[10px] text-zinc-600">{formatTime(comment.createdAt)}</span>
          </div>
          <p className="mt-1 text-[12px] text-zinc-400 whitespace-pre-wrap">{comment.content}</p>
          <div className="flex items-center gap-3 mt-1.5">
            {!isReply && (
              <button onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)} className="text-[10px] text-zinc-600 hover:text-sky-400 transition-colors">Reply</button>
            )}
            {comment.user.id === currentUserId && (
              <button onClick={() => handleDelete(comment.id)} className="text-[10px] text-zinc-600 hover:text-red-400 transition-colors">Delete</button>
            )}
          </div>
        </div>
      </div>

      {replyTo === comment.id && (
        <div className="ml-9 mb-2">
          <textarea
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            placeholder="Write a reply..."
            rows={2}
            className="w-full px-3 py-2 text-[12px] rounded-md border border-zinc-900 bg-black text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-sky-500 resize-none transition-colors duration-75"
          />
          <div className="flex gap-2 mt-1.5">
            <button onClick={() => handleReply(comment.id)} disabled={submitting || !replyContent.trim()} className="px-2.5 py-1 text-[10px] font-medium bg-sky-600 text-white rounded hover:bg-sky-500 disabled:opacity-50 transition-colors">Post</button>
            <button onClick={() => { setReplyTo(null); setReplyContent("") }} className="px-2.5 py-1 text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors">Cancel</button>
          </div>
        </div>
      )}

      {comment.replies?.map(reply => <CommentItem key={reply.id} comment={reply} isReply />)}
    </div>
  )

  return (
    <div>
      <div className="text-[11px] font-medium text-zinc-500 uppercase tracking-wider mb-3">
        Discussion ({comments.length})
      </div>

      <form onSubmit={handleSubmit} className="mb-4">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Share your experience..."
          rows={2}
          className="w-full px-3 py-2 text-[12px] rounded-md border border-zinc-900 bg-black text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-sky-500 resize-none transition-colors duration-75"
        />
        <div className="flex justify-end mt-2">
          <button type="submit" disabled={submitting || !newComment.trim()} className="px-3 py-1.5 text-[11px] font-medium bg-sky-600 text-white rounded hover:bg-sky-500 disabled:opacity-50 transition-colors">
            {submitting ? 'Posting...' : 'Post'}
          </button>
        </div>
      </form>

      {loading ? (
        <div className="text-center py-4 text-zinc-600 text-[12px]">Loading...</div>
      ) : comments.length === 0 ? (
        <div className="text-center py-4 text-zinc-600 text-[12px]">No comments yet</div>
      ) : (
        <div className="divide-y divide-zinc-900">
          {comments.map(comment => <CommentItem key={comment.id} comment={comment} />)}
        </div>
      )}
    </div>
  )
}
