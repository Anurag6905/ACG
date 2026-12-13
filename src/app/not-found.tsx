import { ButtonLink, Container } from '@/components/ui'

export default function NotFound() {
  return (
    <main>
      <Container className="py-24">
        <h1 className="mb-3 text-3xl font-bold">Page not found</h1>
        <p className="mb-6 text-muted">The page may have moved. Pick your country to start again.</p>
        <ButtonLink href="/">Back to home</ButtonLink>
      </Container>
    </main>
  )
}
