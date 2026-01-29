import Link from 'next/link'
import { cn, getYouTubeId } from './utils'

interface VideoThumbnailProps {
  videoUrl: string | null
  title?: string
  badge?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function VideoThumbnail({ videoUrl, title, badge, size = 'md', className }: VideoThumbnailProps) {
  const videoId = videoUrl ? getYouTubeId(videoUrl) : null
  const thumbnailUrl = videoId ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` : null
  
  const heights = { sm: 'h-16', md: 'h-24', lg: 'h-32' }
  
  return (
    <div className={cn('relative rounded-md bg-zinc-950 overflow-hidden', heights[size], className)}>
      {thumbnailUrl ? (
        <img src={thumbnailUrl} alt={title || 'Video'} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <svg className="w-8 h-8 text-zinc-800" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" />
          </svg>
        </div>
      )}
      
      {/* Play icon overlay */}
      <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity duration-75">
        <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center">
          <svg className="w-5 h-5 text-black ml-0.5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>
      </div>
      
      {badge && (
        <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 text-[9px] font-medium bg-black/80 text-white rounded">
          {badge}
        </div>
      )}
    </div>
  )
}

interface VideoCardProps {
  videoUrl: string | null
  title: string
  subtitle?: string
  href?: string
  layout?: 'vertical' | 'horizontal'
}

export function VideoCard({ videoUrl, title, subtitle, href, layout = 'vertical' }: VideoCardProps) {
  const content = layout === 'horizontal' ? (
    <div className="flex gap-3 p-2 rounded-md hover:bg-zinc-950 active:bg-zinc-900 transition-colors duration-75 group">
      <VideoThumbnail videoUrl={videoUrl} title={title} size="sm" className="w-24 flex-shrink-0" />
      <div className="flex-1 min-w-0 py-0.5">
        <h4 className="text-[11px] font-medium text-zinc-300 group-hover:text-white line-clamp-2 transition-colors duration-75">{title}</h4>
        {subtitle && <p className="text-[10px] text-zinc-600 mt-1 truncate">{subtitle}</p>}
      </div>
    </div>
  ) : (
    <div className="rounded-md bg-black border border-zinc-900 overflow-hidden hover:border-zinc-800 transition-colors duration-75 group">
      <VideoThumbnail videoUrl={videoUrl} title={title} size="md" className="rounded-none" />
      <div className="p-2.5">
        <h4 className="text-[12px] font-medium text-zinc-200 group-hover:text-white line-clamp-2 transition-colors duration-75">{title}</h4>
        {subtitle && <p className="text-[10px] text-zinc-500 mt-1 truncate">{subtitle}</p>}
      </div>
    </div>
  )
  
  if (href) {
    return <Link href={href}>{content}</Link>
  }
  
  return content
}
