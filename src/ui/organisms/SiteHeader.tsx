import { FaGithub, FaQrcode } from 'react-icons/fa6'
import { QrHelp } from '../../features/qr-editor/QrHelp'

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner site-width">
        <a className="site-brand" href="#generator" data-entrance>
          <span><FaQrcode aria-hidden="true" /></span>
          Jake’s QR
        </a>
        <div className="site-header-actions">
          <a
            className="header-source"
            href="https://github.com/jacobEliasMoya/QR-Clone"
            aria-label="Source code on GitHub"
            data-entrance
          >
            <FaGithub aria-hidden="true" />
            <span>Source code</span>
          </a>
          <QrHelp />
        </div>
      </div>
    </header>
  )
}
