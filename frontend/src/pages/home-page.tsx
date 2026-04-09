import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowRight, Layers, Shield, Zap } from 'lucide-react'

const features = [
  {
    icon: <Zap className="h-5 w-5" />,
    title: 'Blazing Fast',
    description: 'Vite 8 + Bun for sub-second hot reloads and lightning-fast builds.',
  },
  {
    icon: <Shield className="h-5 w-5" />,
    title: 'Auth Ready',
    description: 'better-auth with email/password, session management and RSA-signed JWTs.',
  },
  {
    icon: <Layers className="h-5 w-5" />,
    title: 'Full Stack Typed',
    description: 'End-to-end TypeScript from Drizzle ORM to React — zero type drift.',
  },
]

export function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="flex flex-col items-center justify-center gap-6 py-24 text-center">
        <Badge variant="secondary" className="text-xs">
          React 19 · Vite 8 · TailwindCSS v4 · better-auth
        </Badge>
        <h1 className="max-w-2xl text-5xl font-bold tracking-tight leading-tight">
          Production-ready{' '}
          <span className="bg-linear-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
            PERN Stack
          </span>{' '}
          boilerplate
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground leading-relaxed">
          A zero-compromise starter with TypeScript, authentication, database ORM, data
          fetching, and global state — all wired up and ready to ship.
        </p>
        <div className="flex gap-3">
          <Button size="lg" asChild>
            <Link to="/register">
              Get started <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/login">Sign in</Link>
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-muted/40 py-20">
        <div className="container mx-auto max-w-4xl px-4">
          <h2 className="mb-12 text-center text-2xl font-bold tracking-tight">
            Everything you need to ship
          </h2>
          <div className="grid gap-8 sm:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="flex flex-col gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  {f.icon}
                </div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stack badges */}
      <section className="py-16">
        <div className="container mx-auto max-w-4xl px-4 text-center">
          <p className="mb-6 text-sm font-medium text-muted-foreground uppercase tracking-widest">
            Tech Stack
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              'PostgreSQL', 'Express', 'React 19', 'Node.js',
              'TypeScript', 'Drizzle ORM', 'better-auth',
              'TanStack Query', 'Zustand', 'TailwindCSS v4', 'ShadCN UI',
            ].map((tech) => (
              <Badge key={tech} variant="outline" className="px-3 py-1 text-xs">
                {tech}
              </Badge>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
