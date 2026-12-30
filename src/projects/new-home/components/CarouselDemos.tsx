import React from 'react';
import dynamic from 'next/dynamic';
import styles from '../styles/new-home.module.css';
import DemoCard from './DemoCard';

const PreviewOllama = dynamic(() => import('./previews/PreviewOllama'), { ssr: false });
const PreviewTrace = dynamic(() => import('./previews/PreviewTraceAnimated'), { ssr: false });
const PreviewAIConfidence = dynamic(() => import('./previews/PreviewAIConfidence'), { ssr: false });
const PreviewComicwox = dynamic(() => import('./previews/PreviewComicwox'), { ssr: false });
const PreviewClipstream = dynamic(() => import('./previews/PreviewClipstream'), { ssr: false });

const CarouselDemos: React.FC = () => {
  return (
    <section className="carousel-demos">
      <div className="carousel-header">
        <span className={`${styles.InterMedium16Spaced} header-label`}>AI DEMOS</span>
      </div>

      <div className="container">
        {/* card-4: AI Confidence — col 1-2, row 1 (wide), label top-right */}
        <DemoCard
          label="AI Confidence tracker"
          href="/work/ai-confidence"
          labelBg="rgba(128, 34, 63, 0.40)"
          labelPosition="top-right"
          navTone="light"
          className="card card-ai-confidence"
        >
          <PreviewAIConfidence />
        </DemoCard>

        {/* card-1: Ollama — col 3, row 1, label bottom-center */}
        <DemoCard
          label="Ollama"
          href="/ollama"
          labelBg="rgba(255, 255, 255, 0.30)"
          labelPosition="bottom-center"
          navTone="dark"
          className="card card-ollama"
        >
          <PreviewOllama />
        </DemoCard>

        {/* card-3: Trace AI — col 4, row 1-2 (tall), label top-left */}
        <DemoCard
          label="Trace AI"
          href="/work/trace"
          labelBg="rgba(255, 255, 255, 0.30)"
          labelTextColor="rgba(49, 49, 49, 0.70)"
          labelPosition="top-left"
          innerBg="var(--preview-trace-bg)"
          navTone="mid"
          className="card card-trace"
        >
          <PreviewTrace />
        </DemoCard>

        {/* card-2: COMICWOX — col 1, row 2, label bottom-center */}
        <DemoCard
          label="AI Brand Design"
          href="/work/comicwox"
          labelBg="rgba(34, 34, 34, 0.82)"
          labelTextColor="rgba(255, 255, 255, 0.90)"
          labelPosition="bottom-center"
          innerBg="#f3f1ef"
          navTone="light"
          className="card card-comicwox"
        >
          <PreviewComicwox />
        </DemoCard>

        {/* The Voice UI card rests until there is a next row. Its styles (.card-voice) are still below;
            PreviewVoice = dynamic(() => import('./previews/PreviewVoiceAnimated'), { ssr: false })
        <DemoCard
          label="Voice UI Library"
          href="/voiceinterface/realtime"
          labelBg="rgba(113, 113, 113, 0.50)"
          labelTextColor="rgba(255, 255, 255, 0.80)"
          labelPosition="bottom-center"
          innerBg="var(--preview-voice-bg)"
          navTone="light"
          className="card card-voice"
        >
          <PreviewVoice />
        </DemoCard>
        */}

        {/* card-5: Clipstream — col 2-3, row 2 (wide), label bottom-center */}
        <DemoCard
          label="Clipstream"
          href="/work/clipstream"
          labelBg="rgba(113, 113, 113, 0.50)"
          labelTextColor="rgba(255, 255, 255, 0.80)"
          labelPosition="bottom-center"
          navTone="light"
          className="card card-clipstream"
        >
          <div className="clipstream-bg" />
          <PreviewClipstream />
        </DemoCard>
      </div>

      <style jsx>{`
        .carousel-demos {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 10px;
          width: 100%;
          overflow: visible;
        }

        @media (max-width: 620px) {
          .carousel-demos {
            padding: 0 20px;
            box-sizing: border-box;
          }
        }

        .carousel-header {
          display: flex;
          padding-bottom: 20px;
          justify-content: center;
          align-items: center;
          width: 100%;
        }

        .header-label {
          color: var(--white-25);
          text-align: center;
        }

        .container {
          display: grid;
          grid-template-columns: repeat(4, 282px);
          grid-template-rows: 321px 321px;
          gap: 10px;
          justify-content: center;
        }

        .container :global(.card-ai-confidence) {
          grid-column: 1 / span 2;
          grid-row: 1;
        }

        .container :global(.card-ollama) {
          grid-column: 3;
          grid-row: 1;
        }

        .container :global(.card-trace) {
          grid-column: 4;
          grid-row: 1 / span 2;
        }

        .container :global(.card-comicwox),
        .container :global(.card-voice) {
          grid-column: 1;
          grid-row: 2;
        }

        .container :global(.card-clipstream) {
          grid-column: 2 / span 2;
          grid-row: 2;
        }

        .placeholder {
          width: 100%;
          height: 100%;
        }

        .placeholder-dark {
          background: var(--preview-ollama-bg);
        }

        .placeholder-light {
          background: var(--preview-voice-bg);
        }

        .clipstream-bg {
          position: absolute;
          inset: 0;
          background-color: var(--preview-clipstream-bg);
          background-image: radial-gradient(circle, var(--preview-clipstream-dots) 1px, transparent 1px);
          background-size: 16px 16px;
        }

        .container :global(.voice-blob) {
          width: 100%;
          height: auto;
          object-fit: contain;
          pointer-events: none;
          user-select: none;
        }

        /* Tablet: rearrange to 2 columns when 4-col no longer fits */
        @media (max-width: 1200px) {
          .container {
            grid-template-columns: repeat(2, 282px);
            grid-template-rows: 321px 321px 321px 321px;
            justify-content: center;
          }

          .container :global(.card-ai-confidence) {
            grid-column: 1 / span 2;
            grid-row: 1;
          }

          .container :global(.card-ollama) {
            grid-column: 1;
            grid-row: 2;
          }

          .container :global(.card-trace) {
            grid-column: 2;
            grid-row: 2 / span 2;
          }

          .container :global(.card-comicwox),
          .container :global(.card-voice) {
            grid-column: 1;
            grid-row: 3;
          }

          .container :global(.card-clipstream) {
            grid-column: 1 / span 2;
            grid-row: 4;
          }
        }

        /* Mobile: single column, full width, preserve aspect ratios */
        @media (max-width: 620px) {
          .container {
            width: 100%;
            grid-template-columns: 1fr;
            grid-template-rows: auto;
          }

          .container :global(.card-ai-confidence),
          .container :global(.card-ollama),
          .container :global(.card-trace),
          .container :global(.card-comicwox),
          .container :global(.card-voice),
          .container :global(.card-clipstream) {
            grid-column: 1;
            grid-row: auto;
          }

          /* Wide cards on mobile should widen without deriving extra height from width */
          .container :global(.card-ai-confidence),
          .container :global(.card-clipstream) {
            aspect-ratio: auto;
            height: 321px;
          }

          /* Standard cards on mobile should widen without deriving extra height from width */
          .container :global(.card-ollama),
          .container :global(.card-comicwox),
        .container :global(.card-voice) {
            aspect-ratio: auto;
            height: 321px;
          }

          /* Trace on mobile should widen without inheriting the desktop two-row height ratio */
          .container :global(.card-trace) {
            aspect-ratio: auto;
            height: 652px;
          }
        }
      `}</style>
    </section>
  );
};

export default CarouselDemos;
