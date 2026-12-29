import Image from 'next/image'
import { SITE_DOMAIN } from '@/lib/config'
import { createPageMetadata } from '@/lib/page-metadata'
import styles from './darwin.module.css'
import { DarwinHero } from './darwin-hero'
import { ResearchStudies } from './research-studies'
import { ResearchWorkflow } from './research-workflow'

const summary =
  'Darwin-27B is a 27-billion-parameter model designed for scientific reasoning, research coding and visual understanding.'

export const metadata = createPageMetadata({
  title: 'Darwin — Intelligence taking shape',
  description: summary,
  canonical: `${SITE_DOMAIN}/darwin`
})

function Workspace() {
  return (
    <section className={styles.workspace} id="research-workspace" aria-labelledby="workspace-title">
      <div className={styles.brands}>
        <div>
          <Image src="/darwin/darwin.svg" width={476} height={120} alt="Darwin" />
          <span aria-hidden="true">×</span>
          <Image src="/darwin/open-science.svg" width={1003} height={149} alt="Open-Science" />
        </div>
      </div>
      <div>
        <h2 id="workspace-title">
          Research with
          <br />
          Open-Science
        </h2>
        <p>
          Darwin provides the model capabilities. Open-Science provides the research environment for
          literature, data, tools and code execution. Research artifacts can link back to their
          inputs, code and execution records for inspection and reuse.
        </p>
        <p>
          Open-Science is open source, model-agnostic and local-first. External model providers and
          tools may receive selected inputs depending on your configuration.
        </p>
        <a href="/open-science" target="_blank" rel="noopener">
          Explore Open-Science <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  )
}

function Availability() {
  return (
    <section id="availability" className={styles.availability} aria-labelledby="availability-title">
      <h2 id="availability-title">Availability &amp; resources</h2>
      <p>What you can explore today.</p>
      <div className={styles.resources}>
        <article>
          <span>Internal preview</span>
          <h3>Darwin-27B</h3>
          <p>Coming soon.</p>
        </article>
        <article>
          <span>Open source</span>
          <h3>Open-Science</h3>
          <p>The research workspace is available now. Explore its source code on GitHub.</p>
          <a href="https://github.com/aipoch/open-science" target="_blank" rel="noopener">
            Explore on GitHub <span aria-hidden="true">↗</span>
          </a>
        </article>
        <article>
          <span>Research workspace</span>
          <h3>Explore Open-Science</h3>
          <p>Learn about the tools and workflows available in the research workspace.</p>
          <a href="/open-science" target="_blank" rel="noopener">
            Visit Open-Science <span aria-hidden="true">↗</span>
          </a>
        </article>
      </div>
    </section>
  )
}

export default function DarwinPage() {
  return (
    <main id="main" className={styles.page}>
      <DarwinHero />
      <div className={styles.content}>
        <section className={styles.about} id="about-darwin" aria-labelledby="about-title">
          <h2 id="about-title">
            Scientific intelligence. <em>Built to explore.</em>
          </h2>
          <p>{summary}</p>
          <ResearchStudies />
        </section>
        <section id="capabilities" className={styles.workflow} aria-labelledby="capabilities-title">
          <h2 id="capabilities-title">
            From a question <em>to a result.</em>
          </h2>
          <p>
            Move from observations to a mathematical model, numerical analysis and interpretation.
            This example illustrates the workflow. It does not show a recorded Darwin run.
          </p>
          <ResearchWorkflow />
        </section>
        <Workspace />
        <section id="future-direction" className={styles.future} aria-labelledby="future-title">
          <h2 id="future-title">Turn verified research into reusable knowledge.</h2>
          <p>
            We’re exploring how <strong>verified methods, code and supporting evidence</strong> can
            become reusable scientific Skills—preserving what worked and how it was tested, so
            future projects can build on it.
          </p>
          <p>
            A separate research direction is to use{' '}
            <strong>explicitly approved research data</strong> for offline training and evaluation
            of future models. Both ideas are still under study. Darwin does not automatically learn
            from your files or sessions.
          </p>
        </section>
        <Availability />
      </div>
    </main>
  )
}
