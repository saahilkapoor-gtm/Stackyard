import { Empty, PageHead } from '../components/ui'

export function NotFound({ what }: { what: string }) {
  return (
    <>
      <PageHead title={`This ${what} does not exist`} />
      <Empty title="Nothing here" action={<a className="btn" href="#/">Go to the dashboard</a>}>The link may be old, or the {what} was removed.</Empty>
    </>
  )
}
