import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './Hero.css';
import CautionTape from '../../components/caution-tape/CautionTape';
import HeroAvatar from '../../components/hero-avatar/HeroAvatar';
import FuzzyText from '../../components/ui/FuzzyText';
import SemiCircleSvg from './semi-circle.svg';
import JackCardSvg from './Jack Card 1.svg';
import RotatingText from '../../components/rotating-text/RotatingText';
import TechText from '../../components/TechText/TechText';
import { playBulbFlickerSound, playQuoteWhoosh } from '../../utils/audioManager';

export default function Hero({ isRevealed }) {
  const words = ["Curiosity", "Late Nights", "Bad Wifi", "One More Tweak"];
  const [cardActive, setCardActive] = useState(false);

  const [isTypingFinished, setIsTypingFinished] = useState(false);
  const [startTyping, setStartTyping] = useState(false);
  const [avatarExpression, setAvatarExpression] = useState('default');
  const expressionTimerRef = useRef(null);
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 768 : false);

  const scheduleExpression = useCallback((nextExpression, delay = 100) => {
    if (expressionTimerRef.current) clearTimeout(expressionTimerRef.current);
    expressionTimerRef.current = setTimeout(() => {
      setAvatarExpression(nextExpression);
    }, delay);
  }, []);

  useEffect(() => {
    return () => {
      if (expressionTimerRef.current) clearTimeout(expressionTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Start typing after bulb flicker finishes (1.5s) and isRevealed is true
  useEffect(() => {
    if (!isRevealed) return;

    // Play bulb flicker sound immediately when revealed
    playBulbFlickerSound();

    // Play quote sound after 3 seconds
    const quoteSoundTimeout = setTimeout(() => {
      playQuoteWhoosh();
    }, 3000);

    const startTimeout = setTimeout(() => {
      setStartTyping(true);
    }, 1500);

    return () => {
      clearTimeout(quoteSoundTimeout);
      clearTimeout(startTimeout);
    };
  }, [isRevealed]);

  // Enable RotatingText once bulb flicker finishes (1.5s)
  useEffect(() => {
    if (!startTyping) return;
    setIsTypingFinished(true);
  }, [startTyping]);



  return (
    <section
      id="home"
      className={`hero-section ${isRevealed ? 'revealed' : ''}`}
      onMouseLeave={() => scheduleExpression('default', 120)}
    >
      {/* Dark background semicircle framing the hero section
      <img
        src={SemiCircleSvg}
        className="hero-semicircle"
        alt="Hero Background Semicircle"
      />
      */}

      <div className="hero-container">
        <div className="hero-centered-content hero-reveal">

          {/* Introductory label */}
          <div className="hero-intro-text">Hi, I'm</div>

          {/* Name Box with Figma selection border & handles */}
          <div
            className="hero-name-box figma-select"
            onMouseEnter={() => scheduleExpression('curious', 80)}
            onMouseLeave={() => scheduleExpression('default', 120)}
          >
            <div className="hero-name">
              <TechText
                text="ARYAN VERMA"
                fontFamily="'Teko', sans-serif"
                fontWeight={600}
                fontSize={150}
                letterSpacing={-0.05}
                color="#FFFFFF"
                accentColor="#FFFFFF"
                align="center"
                reveal="letter"
                dashLength={4}
                dashGap={2}
                strokeWidth={1.5}
                specks={15}
                selection={false}
                labels={false}
                draggable={false}
                clickKick
                intro="none"
                introDuration={2}
                guides={false}
                sweep={true}
                speed={1}
              />
            </div>

            {/* 4 corner Figma-style handles */}
            <div className="figma-handle top-left"></div>
            <div className="figma-handle top-right"></div>
            <div className="figma-handle bottom-left"></div>
            <div className="figma-handle bottom-right"></div>
          </div>

          {/* Headline and rotating word (stacked) */}
          <div className="hero-headline-group">
            <div
              className="hero-accent-lead"
              onMouseEnter={() => scheduleExpression('happy', 80)}
              onMouseLeave={() => scheduleExpression('default', 120)}
            >
              A Designer Driven by
            </div>

            <div className="word-rotator-wrapper">
              {isTypingFinished && (
                <RotatingText
                  texts={words}
                  mainClassName="flickering-word"
                  staggerFrom="last"
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: "-120%", opacity: 0 }}
                  staggerDuration={0.025}
                  splitLevelClassName="overflow-hidden"
                  transition={{ type: "spring", damping: 30, stiffness: 400 }}
                  rotationInterval={2000}
                />
              )}
            </div>

            <div
              className="hero-spec-motto"
              onMouseEnter={() => scheduleExpression('happy', 80)}
              onMouseLeave={() => scheduleExpression('default', 120)}
            >
              {/* "Jack of All Trade" triggers the 3D flipping card popup */}
              <span
                className="inline-card-trigger"
                onMouseEnter={() => setCardActive(true)}
                onMouseLeave={() => setCardActive(false)}
                onClick={() => setCardActive((p) => !p)}
              >
                <span className="underline-jack">Jack of All Trade</span>

                {/* Card popover — always shows FRONT face only */}
                <AnimatePresence>
                  {cardActive && (
                    <motion.div
                      className="hover-card-perspective"
                      initial={{ opacity: 0, rotateY: -90, x: '-50%' }}
                      animate={{ opacity: 1, rotateY: 0, x: '-50%' }}
                      whileHover={{ scale: 2.2, y: -10, x: '-50%', zIndex: 150 }}
                      exit={{ opacity: 0, rotateY: 90, x: '-50%' }}
                      transition={{ duration: 0.45, ease: [0.34, 1.56, 0.64, 1] }}
                    >
                      <motion.div
                        className="jack-card"
                        animate={{ rotateY: 0 }}
                        transition={{ duration: 0.45 }}
                      >
                        {/* CARD FRONT - JACK ♠ */}
                        <div className="card-face card-front">
                          <img src={JackCardSvg} alt="Jack Card Front" className="jack-card-img" />
                        </div>

                        {/* CARD BACK - Custom Skills */}
                        <div className="card-face card-back">
                          <div className="card-back-frame">
                            <span className="back-decor-tag">LOADOUT</span>

                            <ul className="back-skills-list">
                              <li>UI/UX Designer</li>
                              <li>Android Developer</li>
                              <li>Frontend Developer</li>
                            </ul>

                            <div className="back-footer">SYSTEM_OK</div>
                          </div>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </span>{' '}
              Master Of <strong>Some</strong>
            </div>

            <div className="hero-quote-lines" style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              gap: '4px',
              maxWidth: 'min(90vw, 900px)',
              marginInline: 'auto',
              paddingInline: 'clamp(12px, 3vw, 24px)',
              textAlign: 'center',
              lineHeight: '1.15',
              overflowWrap: 'break-word',
              whiteSpace: 'normal'
            }}>
              <FuzzyText
                fontSize="clamp(20px, 2vw, 40px)"
                fontWeight="italic bold"
                fontFamily="inherit"
                color="#ffffff"
                baseIntensity={0.15}
                hoverIntensity={0.4}
                fuzzRange={10}
              >
                {isMobile 
                  ? "Probably Redesigning Something\nin my head right now"
                  : "Probably Redesigning Something in my head right now"}
              </FuzzyText>
            </div>
          </div>

        </div>
      </div>

      {/* Layered interactive avatar positioned behind the caution tape */}
      <HeroAvatar isRevealed={isRevealed} expression={avatarExpression} />

      {/* Layered Editorial Caution Tapes at the bottom of the section */}
      <CautionTape variant="editorial" />
    </section>
  );
}
