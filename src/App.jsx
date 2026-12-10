import { useEffect, useState, Suspense, lazy } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Story from './components/Story'
import Films from './components/Films'
import Portfolio from './components/Portfolio'
import Experience from './components/Experience'
import Skills from './components/Skills'
import Contact from './components/Contact'
import Footer from './components/Footer'
import ReelMarquee from './components/motion/ReelMarquee'
import CursorLabel from './components/motion/CursorLabel'
import ScrollProgress from './components/motion/ScrollProgress'

const reel = ['Director', 'Cinematographer', 'Editor', 'Short films', 'TV commercials', 'AI ad films']

const ProjectModal = lazy(() => import('./components/ProjectModal'))

function App() {
  const [selectedProject, setSelectedProject] = useState(null)

  useEffect(() => {
    document.body.style.overflow = selectedProject ? 'hidden' : ''
  }, [selectedProject])

  return (
    <>
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <ReelMarquee items={reel} />
        <Story />
        <Films onProjectClick={setSelectedProject} />
        <Portfolio onProjectClick={setSelectedProject} />
        <Experience />
        <Skills />
        <Contact />
      </main>
      <Footer />
      <CursorLabel />
      <Suspense fallback={null}>
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />
      </Suspense>
    </>
  )
}

export default App
