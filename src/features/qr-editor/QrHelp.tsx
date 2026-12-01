import { useId, useRef } from 'react'
import { FaQuestion, FaXmark } from 'react-icons/fa6'
import { Button } from '../../ui/atoms/Button'
import { Header } from '../../ui/atoms/Header'
import { Paragraph } from '../../ui/atoms/Paragraph'

const steps = [
  {
    title: 'Encode the link',
    description: 'The generator checks the URL format and turns the address into a grid of light and dark squares. Scanning the code opens that address directly.',
  },
  {
    title: 'Build the preview',
    description: 'Colors, spacing, and your optional logo are applied to the same grid used for the download. Your browser handles the link and logo locally.',
  },
  {
    title: 'Render and verify the file',
    description: 'Choose a pixel size for PNG, JPEG, or WebP, or choose SVG for a scalable file. The app scans the exported image and checks it against your link before saving.',
  },
]

export function QrHelp() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const dialogId = useId()
  const headingId = useId()

  return (
    <>
      <Button
        className="help-button"
        data-entrance
        aria-label="How it works"
        title="How it works"
        aria-haspopup="dialog"
        aria-controls={dialogId}
        onClick={({ currentTarget }) => {
          currentTarget.focus()
          dialogRef.current?.showModal()
        }}
      >
        <FaQuestion aria-hidden="true" />
      </Button>
      <dialog
        ref={dialogRef}
        id={dialogId}
        className="help-dialog"
        aria-labelledby={headingId}
        onClick={({ target, currentTarget }) => {
          if (target === currentTarget) currentTarget.close()
        }}
      >
        <div className="help-panel">
          <div className="help-heading">
            <Header level={2} className="display-type" id={headingId}>How it works</Header>
            <form method="dialog">
              <Button type="submit" className="help-button" aria-label="Close help">
                <FaXmark aria-hidden="true" />
              </Button>
            </form>
          </div>
          <ol className="help-steps">
            {steps.map(({ title, description }) => (
              <li key={title}>
                <Header level={3}>{title}</Header>
                <Paragraph>{description}</Paragraph>
              </li>
            ))}
          </ol>
        </div>
      </dialog>
    </>
  )
}
