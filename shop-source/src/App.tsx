import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { ToastProvider } from './components/ui'
import { WeatherLayer, WeatherProvider } from './components/WeatherFx'
import { LangProvider } from './lib/lang'
import { useRoute } from './lib/router'
import { StoreProvider } from './store/store'
import { Account } from './pages/Account'
import { Admin } from './pages/Admin'
import { Fruits } from './pages/Fruits'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { Tourism } from './pages/Tourism'

function Shell() {
  const route = useRoute()
  const page = route === 'fruits' ? <Fruits /> : route === 'agri-tourism' ? <Tourism /> : route === 'login' ? <Login /> : route === 'account' ? <Account /> : route === 'admin' ? <Admin /> : <Home />
  return (
    <>
      <WeatherLayer off={route === 'admin'} />
      <Nav route={route} />
      <main id="main" tabIndex={-1} className="min-h-[70vh] outline-none">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={route} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>{page}</motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </>
  )
}
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LangProvider><StoreProvider><ToastProvider><WeatherProvider><Shell /></WeatherProvider></ToastProvider></StoreProvider></LangProvider>
    </MotionConfig>
  )
}
