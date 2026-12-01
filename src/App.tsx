import { FaArrowUp, FaGithub, FaLinkedin } from 'react-icons/fa6'
import jakePortrait from './assets/JAKE-CARTOON.png'
import { QrEditor } from './features/qr-editor/QrEditor'
import { Header } from './ui/atoms/Header'
import { Paragraph } from './ui/atoms/Paragraph'
import { PageEntrance } from './ui/organisms/PageEntrance'
import { SiteHeader } from './ui/organisms/SiteHeader'

function App() {
  return (
    <PageEntrance>
      <SiteHeader />
      <main className="site-width">
        <div className="workbench" id="generator">
          <div className="workbench-intro" data-entrance-list>
            <Header level={1} className="display-type">QR code generator<span>.</span></Header>
            <Paragraph>Turn a web link into a free, customizable QR code.</Paragraph>
          </div>
          <QrEditor />
        </div>
        <section className="scan-guide" aria-labelledby="scan-heading" data-entrance-list>
          <Header level={2} className="display-type" id="scan-heading">Before you share.</Header>
          <Paragraph>
            Use dark squares on a light background and leave a clear border around the code. Keep logos small, then
            scan the code at the size you plan to print or display it.
          </Paragraph>
        </section>
      </main>
      <footer className="site-footer site-width">
        <a className="footer-credit" href="https://jacobmoya.com/" data-entrance>
          <span className="footer-portrait">
            <img src={jakePortrait} alt="" width="175" height="257" loading="lazy" />
          </span>
          <span>Built by <strong>Jake Moya</strong></span>
        </a>
        <nav className="footer-links" aria-label="Jake Moya’s profiles" data-entrance-list>
          <a href="https://github.com/jacobEliasMoya"><FaGithub aria-hidden="true" /> GitHub</a>
          <a href="https://www.linkedin.com/in/jacob-moya-317998174/"><FaLinkedin aria-hidden="true" /> LinkedIn</a>
        </nav>
        <a className="footer-return" href="#generator" data-entrance>Back to generator <FaArrowUp aria-hidden="true" /></a>
      </footer>
    </PageEntrance>
  )
}

export default App
