import { MotionConfig } from 'framer-motion'
import { AttackSimulation } from './components/AttackSimulation'
import { BuildChallenge } from './components/BuildChallenge'
import { ComparisonChallenge } from './components/ComparisonChallenge'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { MythsQuiz } from './components/MythsQuiz'
import { ProtectSection } from './components/ProtectSection'
import { StrengthTester } from './components/StrengthTester'
import { useEngine } from './hooks/useEngine'

export default function App() {
  const { engine, error, retry } = useEngine()

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#tester"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to the strength tester
      </a>
      <div className="mx-auto w-full max-w-[1000px] pr-[max(16px,env(safe-area-inset-right,0px))] pl-[max(16px,env(safe-area-inset-left,0px))] sm:pr-[max(24px,env(safe-area-inset-right,0px))] sm:pl-[max(24px,env(safe-area-inset-left,0px))]">
        <Hero />
        <main>
          <StrengthTester engine={engine} engineError={error} onRetry={retry} />
          <AttackSimulation engine={engine} />
          <ComparisonChallenge engine={engine} />
          <BuildChallenge engine={engine} />
          <MythsQuiz />
          <ProtectSection />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  )
}
