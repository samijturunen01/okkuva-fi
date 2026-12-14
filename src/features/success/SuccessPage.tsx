import type { PageProps } from '../../app/pages'

export default function Page({ route }: PageProps) {
  return (
    <div className="container" data-route={route.id}>
      <h1>Kiitos! Palaveripyyntösi on vastaanotettu.</h1>
    </div>
  )
}
