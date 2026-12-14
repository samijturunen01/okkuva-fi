import type { PageProps } from '../../app/pages'

export default function Page({ route }: PageProps) {
  return (
    <div className="container" data-route={route.id}>
      <h1>Yhteenveto ja palaveripyyntö</h1>
    </div>
  )
}
