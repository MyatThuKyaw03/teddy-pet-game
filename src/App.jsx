import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import TopHud from './components/TopHud.jsx';
import BedroomScene from './components/BedroomScene.jsx';
import PetStage from './components/PetStage.jsx';
import BottomDock from './components/BottomDock.jsx';
import ShirtDesignerModal from './components/ShirtDesignerModal.jsx';
import BearUnoModal from './components/BearUnoModal.jsx';
import { MESSAGES, pickRandom } from './data/messages.js';
import {
  MAX_CUSTOM_SHIRTS,
  loadWardrobeState,
  saveWardrobeState,
} from './data/wardrobe.js';
import {
  applyElapsedTime,
  clampActiveEnergy,
  clampStat,
  loadPetState,
  savePetState,
} from './utils/petStorage.js';
import {
  isSoundMuted,
  playChomp,
  playCoinChime,
  playPetPop,
  playSleepToggle,
  playSoftTap,
  setSoundMuted,
} from './utils/soundFx.js';

const HEART_ICONS = ['💗', '💕', '💖', '🩷', '✨'];

export default function App() {
  const initialLoadRef = useRef(null);
  if (initialLoadRef.current === null) {
    initialLoadRef.current = loadPetState();
  }

  const [petState, setPetState] = useState(() => initialLoadRef.current.state);
  const [wardrobe, setWardrobe] = useState(() => loadWardrobeState());
  const [isFeedOpen, setIsFeedOpen] = useState(false);
  const [isClosetOpen, setIsClosetOpen] = useState(false);
  const [isDesignerOpen, setIsDesignerOpen] = useState(false);
  const [isUnoOpen, setIsUnoOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(() => isSoundMuted());
  const [reaction, setReaction] = useState(null); // 'squish' | 'chomp' | null
  const [reactionKey, setReactionKey] = useState(0);
  const [coinPulseKey, setCoinPulseKey] = useState(0);
  const [particles, setParticles] = useState([]);
  const [speechBubble, setSpeechBubble] = useState(null);

  const particleIdRef = useRef(1);
  const bubbleTimerRef = useRef(null);
  const reactionTimerRef = useRef(null);
  const lastBubbleTextRef = useRef('');
  const lastRubSpeechRef = useRef(0);
  const lastCoinRewardRef = useRef(0);

  const showBubble = useCallback((text, durationMs = 4200) => {
    if (!text) return;
    lastBubbleTextRef.current = text;
    setSpeechBubble({ id: Date.now() + Math.random(), text });
    if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = setTimeout(() => {
      setSpeechBubble(null);
    }, durationMs);
  }, []);

  const spawnParticles = useCallback((items, lifetimeMs = 1300) => {
    const created = items.map((item) => ({
      ...item,
      id: particleIdRef.current++,
    }));
    setParticles((prev) => [...prev.slice(-26), ...created]);
    const ids = new Set(created.map((c) => c.id));
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, lifetimeMs);
  }, []);

  const triggerReaction = useCallback((type, durationMs) => {
    setReaction(type);
    setReactionKey((k) => k + 1);
    if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current);
    reactionTimerRef.current = setTimeout(() => {
      setReaction(null);
    }, durationMs);
  }, []);

  // Show initial greeting or sweet "I missed you" welcome-back message
  useEffect(() => {
    const { state, elapsedMinutes, isReturning } = initialLoadRef.current;
    let greeting;
    if (state.isSleeping) {
      greeting = pickRandom(MESSAGES.sleepyPet);
    } else if (isReturning && elapsedMinutes >= 20) {
      greeting = pickRandom(MESSAGES.welcomeBack);
    } else if (state.hunger <= 30) {
      greeting = pickRandom(MESSAGES.lowHunger);
    } else if (state.energy <= 30) {
      greeting = pickRandom(MESSAGES.lowEnergy);
    } else if (state.happiness <= 30) {
      greeting = pickRandom(MESSAGES.lowHappiness);
    } else {
      greeting = pickRandom(MESSAGES.welcome);
    }
    showBubble(greeting, 4800);
  }, [showBubble]);

  // Persist stats & wardrobe whenever they change
  useEffect(() => {
    savePetState(petState);
  }, [petState]);

  useEffect(() => {
    saveWardrobeState(wardrobe);
  }, [wardrobe]);

  // Keep mobile theme-color synced with day/night mode
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', petState.isSleeping ? '#242042' : '#FFF8F0');
    }
  }, [petState.isSleeping]);

  // Live stat tick + visibility resume (realistic offline catch-up when returning to tab/app)
  useEffect(() => {
    const syncElapsed = () => {
      setPetState((prev) => {
        const { nextState, elapsedMinutes } = applyElapsedTime(prev, Date.now());
        if (elapsedMinutes >= 25 && !nextState.isSleeping) {
          showBubble(pickRandom(MESSAGES.welcomeBack, lastBubbleTextRef.current), 4800);
        }
        return nextState;
      });
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncElapsed();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    const decayTimer = setInterval(syncElapsed, 15000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      clearInterval(decayTimer);
    };
  }, [showBubble]);

  // Cozy Sleep Mode loop: steadily restores Energy & spawns floating Zzz particles
  useEffect(() => {
    if (!petState.isSleeping) return undefined;

    const spawnZzz = () => {
      spawnParticles(
        [
          {
            type: 'zzz',
            x: 232 + (Math.random() * 14 - 7),
            y: 162 + (Math.random() * 12 - 6),
            size: 15 + Math.floor(Math.random() * 6),
            content: Math.random() > 0.35 ? 'Zzz' : 'z',
          },
        ],
        2700
      );
    };

    const firstZzz = setTimeout(spawnZzz, 260);
    const zzzInterval = setInterval(spawnZzz, 1350);

    const restInterval = setInterval(() => {
      setPetState((prev) => {
        if (!prev.isSleeping) return prev;
        if (prev.energy >= 100) return { ...prev, lastUpdated: Date.now() };
        return {
          ...prev,
          energy: clampActiveEnergy(prev.energy + 2),
          lastUpdated: Date.now(),
        };
      });
    }, 2400);

    return () => {
      clearTimeout(firstZzz);
      clearInterval(zzzInterval);
      clearInterval(restInterval);
    };
  }, [petState.isSleeping, spawnParticles]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
      if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current);
    };
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = setSoundMuted(!prev);
      if (!next) {
        playSoftTap();
      }
      return next;
    });
  }, []);

  // Pet interaction (tap or rub directly on Ko Ko Bear, or tap Pet button)
  const handlePetInteract = useCallback(
    ({ x, y, isRub = false }) => {
      triggerReaction('squish', 480);
      playPetPop();

      const count = isRub ? 2 : 3;
      const hearts = Array.from({ length: count }, (_, idx) => ({
        type: 'heart',
        x: x + (Math.random() * 44 - 22),
        y: y - 8 + (Math.random() * 18 - 9) - idx * 6,
        size: 16 + Math.floor(Math.random() * 9),
        drift: Math.round(Math.random() * 46 - 23),
        rot: Math.round(Math.random() * 24 - 12),
        content: HEART_ICONS[Math.floor(Math.random() * HEART_ICONS.length)],
      }));
      spawnParticles(hearts, 1250);

      const now = Date.now();
      let earnedCoins = 0;
      if (now - lastCoinRewardRef.current >= 2800) {
        earnedCoins = 2;
        lastCoinRewardRef.current = now;
        setCoinPulseKey((k) => k + 1);
        playCoinChime();
        spawnParticles(
          [
            {
              type: 'pop',
              x: x + 16,
              y: y - 24,
              size: 13,
              drift: 10,
              color: petState.isSleeping ? '#FFE59C' : '#B7721B',
              content: '+2 🍯',
            },
          ],
          1150
        );
      }

      setPetState((prev) => ({
        ...prev,
        happiness: clampStat(prev.happiness + (isRub ? 3 : 6)),
        honeyCoins: prev.honeyCoins + earnedCoins,
        lastUpdated: now,
      }));

      if (!isRub || now - lastRubSpeechRef.current > 2100) {
        lastRubSpeechRef.current = now;
        const pool = petState.isSleeping ? MESSAGES.sleepyPet : MESSAGES.pet;
        showBubble(pickRandom(pool, lastBubbleTextRef.current), 3800);
      }
    },
    [petState.isSleeping, showBubble, spawnParticles, triggerReaction]
  );

  const handlePetButton = () => {
    setIsFeedOpen(false);
    setIsClosetOpen(false);
    handlePetInteract({
      x: 162 + (Math.random() * 26 - 13),
      y: 165 + (Math.random() * 18 - 9),
      isRub: false,
    });
  };

  const handleToggleFeed = () => {
    setIsClosetOpen(false);
    setIsFeedOpen((open) => !open);
  };

  const handleToggleCloset = () => {
    setIsFeedOpen(false);
    setIsClosetOpen((open) => !open);
  };

  // --- Bear-Uno Play Integration (costs 10 Energy; Win: +30 Coins / +25 Happy; Loss: +10 Coins / +15 Happy) ---
  const handleStartPlay = () => {
    setIsFeedOpen(false);
    setIsClosetOpen(false);
    if (petState.energy < 10) {
      triggerReaction('squish', 460);
      showBubble(pickRandom(MESSAGES.tooSleepyToPlay, lastBubbleTextRef.current), 4400);
      return;
    }
    setPetState((prev) => ({
      ...prev,
      isSleeping: false,
      energy: clampActiveEnergy(prev.energy - 10),
      lastUpdated: Date.now(),
    }));
    setIsUnoOpen(true);
  };

  const handleUnoRematch = () => {
    if (petState.energy < 10) return false;
    setPetState((prev) => ({
      ...prev,
      energy: clampActiveEnergy(prev.energy - 10),
      lastUpdated: Date.now(),
    }));
    return true;
  };

  const handleUnoComplete = useCallback(
    (outcome) => {
      const coinBonus = outcome === 'win' ? 30 : 10;
      const happyBonus = outcome === 'win' ? 25 : 15;
      setCoinPulseKey((k) => k + 1);
      playCoinChime();
      setPetState((prev) => ({
        ...prev,
        honeyCoins: prev.honeyCoins + coinBonus,
        happiness: clampStat(prev.happiness + happyBonus),
        lastUpdated: Date.now(),
      }));
    },
    []
  );

  const handleCloseUno = () => {
    setIsUnoOpen(false);
    showBubble('That was so fun, Honey! Wanna play Bear-Uno again later? 🃏💛', 4000);
  };

  const handleSelectSnack = (snack, effectiveCost) => {
    if (petState.honeyCoins < effectiveCost) {
      showBubble(pickRandom(MESSAGES.noCoins, lastBubbleTextRef.current), 3600);
      return;
    }

    setIsFeedOpen(false);
    triggerReaction('chomp', 700);
    playChomp();

    spawnParticles(
      [
        {
          type: 'pop',
          x: 166,
          y: 160,
          size: 30,
          drift: 0,
          content: snack.emoji,
        },
        {
          type: 'heart',
          x: 130,
          y: 152,
          size: 18,
          drift: -22,
          rot: -10,
          content: '✨',
        },
        {
          type: 'heart',
          x: 204,
          y: 154,
          size: 18,
          drift: 22,
          rot: 10,
          content: '💛',
        },
      ],
      1200
    );

    if (effectiveCost > 0) {
      setCoinPulseKey((k) => k + 1);
    }

    setPetState((prev) => ({
      ...prev,
      isSleeping: false,
      hunger: clampStat(prev.hunger + snack.hunger),
      happiness: clampStat(prev.happiness + snack.happiness),
      honeyCoins: Math.max(0, prev.honeyCoins - effectiveCost),
      lastUpdated: Date.now(),
    }));

    showBubble(snack.reaction || pickRandom(MESSAGES.feed, lastBubbleTextRef.current), 4200);
  };

  const handleToggleSleep = () => {
    setIsFeedOpen(false);
    setIsClosetOpen(false);
    const nextSleeping = !petState.isSleeping;
    playSleepToggle(nextSleeping);

    setPetState((prev) => ({
      ...prev,
      isSleeping: nextSleeping,
      lastUpdated: Date.now(),
    }));

    if (nextSleeping) {
      showBubble(pickRandom(MESSAGES.sleep, lastBubbleTextRef.current), 3800);
    } else {
      triggerReaction('squish', 480);
      spawnParticles(
        [
          { type: 'heart', x: 145, y: 148, size: 18, drift: -18, rot: -10, content: '☀️' },
          { type: 'heart', x: 192, y: 144, size: 17, drift: 18, rot: 10, content: '✨' },
        ],
        1200
      );
      showBubble(pickRandom(MESSAGES.wake, lastBubbleTextRef.current), 4200);
    }
  };

  // --- Wardrobe & Custom Wear Handlers ---
  const spawnDressupSparkles = useCallback(() => {
    spawnParticles(
      [
        { type: 'heart', x: 126, y: 154, size: 18, drift: -20, rot: -12, content: '✨' },
        { type: 'heart', x: 212, y: 148, size: 18, drift: 20, rot: 12, content: '💖' },
        { type: 'heart', x: 170, y: 124, size: 16, drift: 0, rot: 6, content: '⭐' },
      ],
      1150
    );
  }, [spawnParticles]);

  const handleSelectWardrobeItem = (item) => {
    const isUnlocked = wardrobe.unlockedIds.includes(item.id);
    const isWearing = wardrobe.equipped[item.slot] === item.id;

    if (isWearing) {
      // Tap again to take off cleanly
      setWardrobe((prev) => ({
        ...prev,
        equipped: { ...prev.equipped, [item.slot]: null },
      }));
      return;
    }

    if (!isUnlocked) {
      if (petState.honeyCoins < item.cost) {
        showBubble(pickRandom(MESSAGES.needCoinsWardrobe, lastBubbleTextRef.current), 3600);
        return;
      }
      setCoinPulseKey((k) => k + 1);
      playCoinChime();
      setPetState((prev) => ({
        ...prev,
        honeyCoins: Math.max(0, prev.honeyCoins - item.cost),
        happiness: clampStat(prev.happiness + 4),
        lastUpdated: Date.now(),
      }));
      setWardrobe((prev) => ({
        ...prev,
        unlockedIds: prev.unlockedIds.includes(item.id)
          ? prev.unlockedIds
          : [...prev.unlockedIds, item.id],
        equipped: { ...prev.equipped, [item.slot]: item.id },
      }));
    } else {
      playSoftTap();
      setWardrobe((prev) => ({
        ...prev,
        equipped: { ...prev.equipped, [item.slot]: item.id },
      }));
    }

    triggerReaction('squish', 460);
    spawnDressupSparkles();
    showBubble(item.reaction, 3800);
  };

  const handleUnequipSlot = (slot) => {
    setWardrobe((prev) => ({
      ...prev,
      equipped: { ...prev.equipped, [slot]: null },
    }));
  };

  const handleEquipCustomShirt = (shirtId) => {
    const key = `custom:${shirtId}`;
    setWardrobe((prev) => {
      const nextVal = prev.equipped.outfit === key ? null : key;
      return {
        ...prev,
        equipped: { ...prev.equipped, outfit: nextVal },
      };
    });
    triggerReaction('squish', 460);
    spawnDressupSparkles();
    showBubble(pickRandom(MESSAGES.customShirt, lastBubbleTextRef.current), 4000);
  };

  const handleDeleteCustomShirt = (shirtId) => {
    const key = `custom:${shirtId}`;
    setWardrobe((prev) => ({
      ...prev,
      customShirts: prev.customShirts.filter((s) => s.id !== shirtId),
      equipped:
        prev.equipped.outfit === key
          ? { ...prev.equipped, outfit: null }
          : prev.equipped,
    }));
  };

  const handleSaveCustomShirt = ({ name, baseColor, dataUrl }) => {
    if (wardrobe.customShirts.length >= MAX_CUSTOM_SHIRTS) return;
    const id = `tee_${Date.now()}`;
    const newShirt = {
      id,
      name,
      baseColor,
      dataUrl,
      createdAt: Date.now(),
    };

    setWardrobe((prev) => ({
      ...prev,
      customShirts: [newShirt, ...prev.customShirts].slice(0, MAX_CUSTOM_SHIRTS),
      equipped: { ...prev.equipped, outfit: `custom:${id}` },
    }));

    setIsDesignerOpen(false);
    setIsClosetOpen(false);
    playCoinChime();
    triggerReaction('chomp', 680);
    spawnDressupSparkles();
    setPetState((prev) => ({
      ...prev,
      happiness: clampStat(prev.happiness + 8),
      lastUpdated: Date.now(),
    }));
    showBubble(pickRandom(MESSAGES.customShirt, lastBubbleTextRef.current), 4600);
  };

  // Compute cozy mood pill & subtle thought hint
  const { mood, needsHint } = useMemo(() => {
    if (petState.isSleeping) {
      return {
        mood: { emoji: '💤', label: 'Napping' },
        needsHint: null,
      };
    }
    if (petState.hunger <= 30) {
      return {
        mood: { emoji: '🍰', label: 'Hungry' },
        needsHint: { emoji: '🍰', label: 'Snack?' },
      };
    }
    if (petState.energy <= 30) {
      return {
        mood: { emoji: '🌙', label: 'Sleepy' },
        needsHint: { emoji: '💤', label: 'Sleepy' },
      };
    }
    if (petState.happiness <= 30) {
      return {
        mood: { emoji: '🥺', label: 'Cuddles?' },
        needsHint: { emoji: '💗', label: 'Pet me' },
      };
    }
    if (petState.happiness >= 85 && petState.hunger >= 70 && petState.energy >= 65) {
      return {
        mood: { emoji: '✨', label: 'Blissful' },
        needsHint: null,
      };
    }
    return {
      mood: { emoji: '🧸', label: 'Cozy' },
      needsHint: null,
    };
  }, [petState.energy, petState.happiness, petState.hunger, petState.isSleeping]);

  return (
    <div
      className={`flex min-h-[100dvh] w-full items-center justify-center overflow-x-hidden transition-colors duration-700 sm:p-4 ${
        petState.isSleeping ? 'desktop-backdrop-night' : 'desktop-backdrop-day'
      }`}
    >
      {/* Mobile-first full-screen handheld shell (centered max-w-430px on desktop) */}
      <main
        className={`relative flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden transition-all duration-700 sm:h-[min(860px,calc(100dvh-2rem))] sm:rounded-[38px] sm:border-[6px] ${
          petState.isSleeping
            ? 'bg-[#242042] sm:border-[#393363] sm:shadow-[0_26px_70px_rgba(9,7,26,0.6)]'
            : 'bg-[#FFF8F0] sm:border-[#FFFDF9] sm:shadow-[0_26px_70px_rgba(147,108,82,0.2)]'
        }`}
      >
        {/* Top Handheld Status HUD */}
        <TopHud
          stats={petState}
          mood={mood}
          coinPulseKey={coinPulseKey}
          isSleeping={petState.isSleeping}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
        />

        {/* Center Cozy Bedroom + Interactive Ko Ko Bear + Layered Outfits */}
        <BedroomScene isSleeping={petState.isSleeping} onToggleLamp={handleToggleSleep}>
          <PetStage
            isSleeping={petState.isSleeping}
            isClosetOpen={isClosetOpen}
            wardrobe={wardrobe}
            reaction={reaction}
            reactionKey={reactionKey}
            speechBubble={speechBubble}
            particles={particles}
            needsHint={needsHint}
            onPetInteract={handlePetInteract}
          />
        </BedroomScene>

        {/* Bottom Handheld Action Dock + Snack Tray + Closet Drawer */}
        <BottomDock
          isSleeping={petState.isSleeping}
          isFeedOpen={isFeedOpen}
          isClosetOpen={isClosetOpen}
          honeyCoins={petState.honeyCoins}
          wardrobe={wardrobe}
          onPetButton={handlePetButton}
          onToggleFeed={handleToggleFeed}
          onStartPlay={handleStartPlay}
          onToggleCloset={handleToggleCloset}
          onSelectSnack={handleSelectSnack}
          onToggleSleep={handleToggleSleep}
          onSelectWardrobeItem={handleSelectWardrobeItem}
          onUnequipSlot={handleUnequipSlot}
          onEquipCustomShirt={handleEquipCustomShirt}
          onDeleteCustomShirt={handleDeleteCustomShirt}
          onOpenDesigner={() => setIsDesignerOpen(true)}
        />

        {/* Touch-friendly Custom DIY Shirt Designer Studio Modal */}
        {isDesignerOpen && (
          <ShirtDesignerModal
            isSleeping={petState.isSleeping}
            savedCount={wardrobe.customShirts.length}
            onSaveShirt={handleSaveCustomShirt}
            onClose={() => setIsDesignerOpen(false)}
          />
        )}

        {/* 1v1 Bear-Uno Card Game Modal */}
        {isUnoOpen && (
          <BearUnoModal
            wardrobe={wardrobe}
            honeyCoins={petState.honeyCoins}
            energy={petState.energy}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onGameComplete={handleUnoComplete}
            onRequestRematch={handleUnoRematch}
            onClose={handleCloseUno}
          />
        )}
      </main>
    </div>
  );
}
