import { Contact } from './components/Contact';
import { Education } from './components/Education';
import { Experience } from './components/Experience';
import { Featured } from './components/Featured';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Research } from './components/Research';
import { Route } from './components/Route';
import { Skills } from './components/Skills';

export function ClassicPage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Route />
        <Featured />
        <Research />
        <Experience />
        <Skills />
        <Education />
      </main>
      <Contact />
    </>
  );
}
