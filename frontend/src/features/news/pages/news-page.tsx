import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/hooks/use-auth'
import { newsApi, type NewsArticle } from '../api/news-api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Pencil, Trash2, Plus, Loader2, X, Check, Newspaper } from 'lucide-react'

// ─── Create Form ──────────────────────────────────────────────────────────────
function CreateArticleForm({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  const { mutate, isPending, error } = useMutation({
    mutationFn: () => newsApi.create({ title, content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['news'] })
      onClose()
    },
  })

  return (
    <Card className="mb-6 border-primary/30">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Plus className="h-4 w-4" /> New Article
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Input
          id="news-title"
          placeholder="Article title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Textarea
          id="news-content"
          placeholder="Article content…"
          rows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        {error && <p className="text-sm text-destructive">{error.message}</p>}
      </CardContent>
      <CardFooter className="gap-2 justify-end">
        <Button variant="ghost" size="sm" onClick={onClose} disabled={isPending}>
          <X className="h-4 w-4 mr-1" /> Cancel
        </Button>
        <Button
          size="sm"
          onClick={() => mutate()}
          disabled={isPending || !title.trim() || !content.trim()}
        >
          {isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
          Publish
        </Button>
      </CardFooter>
    </Card>
  )
}

// ─── Edit Inline ──────────────────────────────────────────────────────────────
function EditForm({ article, onClose }: { article: NewsArticle; onClose: () => void }) {
  const queryClient = useQueryClient()
  const [title, setTitle] = useState(article.title)
  const [content, setContent] = useState(article.content)

  const { mutate, isPending, error } = useMutation({
    mutationFn: () => newsApi.update(article.id, { title, content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['news'] })
      onClose()
    },
  })

  return (
    <div className="space-y-3 mt-3">
      <Input value={title} onChange={(e) => setTitle(e.target.value)} />
      <Textarea rows={4} value={content} onChange={(e) => setContent(e.target.value)} />
      {error && <p className="text-sm text-destructive">{error.message}</p>}
      <div className="flex gap-2 justify-end">
        <Button variant="ghost" size="sm" onClick={onClose} disabled={isPending}>
          <X className="h-4 w-4 mr-1" /> Cancel
        </Button>
        <Button size="sm" onClick={() => mutate()} disabled={isPending || !title.trim() || !content.trim()}>
          {isPending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
          Save
        </Button>
      </div>
    </div>
  )
}

// ─── Single Article Card ──────────────────────────────────────────────────────
function ArticleCard({ article, currentUserId }: { article: NewsArticle; currentUserId?: string }) {
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState(false)
  const isOwner = article.authorId === currentUserId

  const { mutate: deleteMutate, isPending: isDeleting } = useMutation({
    mutationFn: () => newsApi.delete(article.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['news'] }),
  })

  const formattedDate = new Date(article.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-snug">{article.title}</CardTitle>
          {isOwner && !editing && (
            <div className="flex shrink-0 gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setEditing(true)}
                title="Edit"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                    disabled={isDeleting}
                    title="Delete"
                  >
                    {isDeleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete the article.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => deleteMutate()} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </div>
        <CardDescription className="text-xs">{formattedDate}</CardDescription>
      </CardHeader>

      <Separator />

      <CardContent className="pt-3 text-sm text-muted-foreground whitespace-pre-wrap">
        {editing ? (
          <EditForm article={article} onClose={() => setEditing(false)} />
        ) : (
          article.content
        )}
      </CardContent>

      {isOwner && (
        <CardFooter className="pt-0 pb-3">
          <Badge variant="outline" className="text-xs">Your article</Badge>
        </CardFooter>
      )}
    </Card>
  )
}

// ─── Main News Page ───────────────────────────────────────────────────────────
export function NewsPage() {
  const { user } = useAuth()
  const [showCreate, setShowCreate] = useState(false)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['news'],
    queryFn: () => newsApi.getAll(),
  })

  const articles = data?.data ?? []

  return (
    <div className="container mx-auto max-w-3xl px-4 py-10">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Newspaper className="h-7 w-7" /> News
          </h1>
          <p className="mt-1 text-muted-foreground text-sm">Latest articles from the community</p>
        </div>
        {user && !showCreate && (
          <Button size="sm" onClick={() => setShowCreate(true)}>
            <Plus className="h-4 w-4 mr-1" /> Write Article
          </Button>
        )}
      </div>

      {/* Create form */}
      {showCreate && <CreateArticleForm onClose={() => setShowCreate(false)} />}

      {/* States */}
      {isLoading && (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading articles…
        </div>
      )}

      {isError && (
        <div className="text-center py-16">
          <p className="text-destructive font-medium">Failed to load articles.</p>
          <p className="text-muted-foreground text-sm mt-1">Make sure the backend is running.</p>
        </div>
      )}

      {!isLoading && !isError && articles.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Newspaper className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p>No articles yet. Be the first to write one!</p>
        </div>
      )}

      {/* Articles list */}
      <div className="space-y-4">
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} currentUserId={user?.id} />
        ))}
      </div>
    </div>
  )
}
