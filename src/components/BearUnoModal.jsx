import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import BearOutfitOverlay from './BearOutfitOverlay.jsx';
import UnoCard, { UnoCardBack } from './UnoCard.jsx';
import { PET_CONFIG } from '../data/messages.js';
import {
  COLOR_THEMES,
  UNO_COLORS,
  chooseBearMove,
  dealNewGame,
  drawFromPiles,
  getCardEffect,
  isCardPlayable,
} from '../utils/bearUnoEngine.js';
import {
  playCardFlip,
  playCardSpecial,
  playCoinChime,
  playSoftTap,
  playUnoFanfare,
} from '../utils/soundFx.js';

const GAME_ENERGY_COST = 10;

function createInitialSession() {
  return {
    ...dealNewGame(),
    turnSeq: 1,
    winner: null,
    playerCalledUno: false,
    drewPlayableCardId: null,
    statusBanner: 'Your turn! Tap a glowing card ✨',
  };
}

export default function BearUnoModal({
  wardrobe,
  honeyCoins,
  energy,
  isMuted,
  onToggleMute,
  onGameComplete,
  onRequestRematch,
  onClose,
}) {
  const [game, setGame] = useState(() => createInitialSession());
  const [pendingWildCard, setPendingWildCard] = useState(null);
  const [bearReaction, setBearReaction] = useState(null); // 'shake' | 'smug' | 'squish' | null
  const [bearReactionKey, setBearReactionKey] = useState(0);
  const [bearSpeech, setBearSpeech] = useState(
    `Let's play Bear-Uno, ${PET_CONFIG.ownerName}! Your move first 🃏`
  );
  const [isBearThinking, setIsBearThinking] = useState(false);
  const [rematchWarning, setRematchWarning] = useState('');

  const rewardAwardedRef = useRef(false);
  const reactionTimerRef = useRef(null);
  const gameRef = useRef(game);
  gameRef.current = game;

  const topDiscard = game.discardPile[game.discardPile.length - 1];
  const prevDiscard =
    game.discardPile.length > 1
      ? game.discardPile[game.discardPile.length - 2]
      : null;

  const triggerBearReaction = useCallback((type, speechText, durationMs = 640) => {
    if (speechText) setBearSpeech(speechText);
    if (type) {
      setBearReaction(type);
      setBearReactionKey((k) => k + 1);
      if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current);
      reactionTimerRef.current = setTimeout(() => {
        setBearReaction(null);
      }, durationMs);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current);
    };
  }, []);

  const playableIds = useMemo(() => {
    if (game.turn !== 'player' || game.winner || pendingWildCard) {
      return new Set();
    }
    const ids = new Set();
    for (const card of game.playerHand) {
      if (isCardPlayable(card, topDiscard, game.activeColor)) {
        ids.add(card.id);
      }
    }
    return ids;
  }, [game.activeColor, game.playerHand, game.turn, game.winner, pendingWildCard, topDiscard]);

  const hasAnyPlayable = playableIds.size > 0;

  // Commit Honey playing a card (computed synchronously from gameRef so React 19 batching
  // never defers reaction bubbles or win rewards)
  const commitPlayerCard = useCallback(
    (card, chosenColor) => {
      const prev = gameRef.current;
      if (prev.turn !== 'player' || prev.winner) return;
      if (!prev.playerHand.some((c) => c.id === card.id)) return;

      let nextDraw = prev.drawPile;
      let nextDiscard = [...prev.discardPile, card];
      let nextPlayerHand = prev.playerHand.filter((c) => c.id !== card.id);
      let nextBearHand = [...prev.bearHand];
      let nextCalledUno = prev.playerCalledUno;
      const nextColor = card.kind === 'wild' ? chosenColor : card.color;

      // 1. Check immediate player win!
      if (nextPlayerHand.length === 0) {
        const nextState = {
          ...prev,
          drawPile: nextDraw,
          discardPile: nextDiscard,
          playerHand: nextPlayerHand,
          bearHand: nextBearHand,
          activeColor: nextColor,
          winner: 'player',
          drewPlayableCardId: null,
          statusBanner: `You beat ${PET_CONFIG.petName}! 🎉`,
        };
        gameRef.current = nextState;
        setGame(nextState);
        playUnoFanfare();
        triggerBearReaction('squish', 'Rematch!! I went easy on you!');
        if (!rewardAwardedRef.current) {
          rewardAwardedRef.current = true;
          onGameComplete('win');
        }
        return;
      }

      // 2. Check floating UNO! penalty (playing 2 -> 1 without tapping UNO!)
      let penaltyApplied = false;
      if (prev.playerHand.length === 2 && nextPlayerHand.length === 1) {
        if (!prev.playerCalledUno) {
          const pen = drawFromPiles(nextDraw, nextDiscard, 2);
          nextDraw = pen.drawPile;
          nextDiscard = pen.discardPile;
          nextPlayerHand = [...nextPlayerHand, ...pen.drawn];
          nextCalledUno = false;
          penaltyApplied = true;
        }
      } else if (nextPlayerHand.length > 2) {
        nextCalledUno = false;
      }

      // 3. Apply 2-player Uno card effects (Reverse acts as Skip!)
      const effect = getCardEffect(card, 'player');
      if (effect.drawCount > 0) {
        const hit = drawFromPiles(nextDraw, nextDiscard, effect.drawCount);
        nextDraw = hit.drawPile;
        nextDiscard = hit.discardPile;
        nextBearHand = [...nextBearHand, ...hit.drawn];
      }

      // 4. Determine Bear reaction & status banner
      let nextBearReact = null;
      let nextBearSpeech = '';
      let banner = '';
      if (effect.drawCount > 0) {
        nextBearReact = 'shake';
        nextBearSpeech = "Hey!! That's unfair! 😭";
        banner = penaltyApplied
          ? `Forgot UNO (+2 penalty)! ${effect.label} Go again!`
          : `${effect.label} ${PET_CONFIG.petName} draws ${effect.drawCount} — your turn again!`;
      } else if (penaltyApplied) {
        nextBearReact = 'smug';
        nextBearSpeech = 'Aha! You forgot to tap UNO! +2 penalty cards~ 😜';
        banner = 'Forgot UNO! +2 penalty cards!';
      } else if (effect.nextTurn === 'player') {
        nextBearReact = 'shake';
        nextBearSpeech =
          card.value === 'reverse'
            ? 'Whoa, Reverse skips me! Your turn again! ⇄'
            : 'Hey, I got skipped! Go ahead, Honey! ⊘';
        banner = effect.label;
      } else if (nextPlayerHand.length === 1) {
        nextBearReact = 'shake';
        nextBearSpeech = 'Only 1 card left?! Uh oh!! 😳';
        banner = 'UNO! 1 card left! 🎉';
      } else if (card.kind === 'wild') {
        nextBearSpeech = `Ooh, switching to ${COLOR_THEMES[nextColor].short}! Let me think...`;
        banner = `Wild! Color is now ${COLOR_THEMES[nextColor].short}`;
      } else {
        banner = `${PET_CONFIG.petName}'s turn...`;
      }

      const nextState = {
        ...prev,
        drawPile: nextDraw,
        discardPile: nextDiscard,
        playerHand: nextPlayerHand,
        bearHand: nextBearHand,
        activeColor: nextColor,
        turn: effect.nextTurn,
        turnSeq: prev.turnSeq + 1,
        playerCalledUno: nextCalledUno,
        drewPlayableCardId: null,
        statusBanner: banner,
      };
      gameRef.current = nextState;
      setGame(nextState);

      if (effect.drawCount > 0 || effect.nextTurn === 'player' || card.kind === 'wild') {
        playCardSpecial();
      } else {
        playCardFlip();
      }

      if (nextBearReact || nextBearSpeech) {
        triggerBearReaction(nextBearReact, nextBearSpeech);
      }
    },
    [onGameComplete, triggerBearReaction]
  );

  const handlePlayerCardClick = (card) => {
    if (game.turn !== 'player' || game.winner || pendingWildCard) return;
    if (!isCardPlayable(card, topDiscard, game.activeColor)) return;

    // If Wild is the very last card, win immediately without needing a color picker
    if (card.kind === 'wild' && game.playerHand.length > 1) {
      setPendingWildCard(card);
      return;
    }

    commitPlayerCard(card, card.kind === 'wild' ? game.activeColor : card.color);
  };

  const handleWildColorPick = (color) => {
    if (!pendingWildCard) return;
    const card = pendingWildCard;
    setPendingWildCard(null);
    commitPlayerCard(card, color);
  };

  const handlePlayerDraw = () => {
    if (game.turn !== 'player' || game.winner || pendingWildCard) return;
    if (game.drewPlayableCardId) return;
    playCardFlip();

    setGame((prev) => {
      if (prev.turn !== 'player' || prev.winner) return prev;
      const top = prev.discardPile[prev.discardPile.length - 1];
      const res = drawFromPiles(prev.drawPile, prev.discardPile, 1);
      if (res.drawn.length === 0) {
        return {
          ...prev,
          turn: 'bear',
          turnSeq: prev.turnSeq + 1,
          statusBanner: 'No cards left to draw — Bear’s turn!',
        };
      }

      const drawnCard = res.drawn[0];
      const nextHand = [...prev.playerHand, drawnCard];
      const canPlayDrawn = isCardPlayable(drawnCard, top, prev.activeColor);

      if (canPlayDrawn) {
        return {
          ...prev,
          drawPile: res.drawPile,
          discardPile: res.discardPile,
          playerHand: nextHand,
          playerCalledUno: false,
          drewPlayableCardId: drawnCard.id,
          statusBanner: res.reshuffled
            ? 'Reshuffled! Play your drawn card or Pass ✨'
            : 'Playable draw! Play it or tap Pass ✨',
        };
      }

      return {
        ...prev,
        drawPile: res.drawPile,
        discardPile: res.discardPile,
        playerHand: nextHand,
        playerCalledUno: false,
        drewPlayableCardId: null,
        turn: 'bear',
        turnSeq: prev.turnSeq + 1,
        statusBanner: res.reshuffled
          ? `Reshuffled & drew 1 — ${PET_CONFIG.petName}'s turn!`
          : `Drew a card — ${PET_CONFIG.petName}'s turn!`,
      };
    });
  };

  const handlePassAfterDraw = () => {
    if (game.turn !== 'player' || !game.drewPlayableCardId || game.winner) return;
    setGame((prev) => ({
      ...prev,
      turn: 'bear',
      turnSeq: prev.turnSeq + 1,
      drewPlayableCardId: null,
      statusBanner: `${PET_CONFIG.petName}'s turn...`,
    }));
  };

  const handleCallUno = () => {
    if (game.playerHand.length !== 2 || game.winner || game.playerCalledUno) return;
    playUnoFanfare();
    setGame((prev) => ({
      ...prev,
      playerCalledUno: true,
      statusBanner: 'UNO called! Now play your card! 🔥',
    }));
    triggerBearReaction('shake', `Whoa!! ${PET_CONFIG.ownerName} called UNO! 👀`);
  };

  // Ko Ko Bear AI turn with natural 0.8s thinking delay
  useEffect(() => {
    if (game.turn !== 'bear' || game.winner) {
      setIsBearThinking(false);
      return undefined;
    }

    setIsBearThinking(true);
    const timer = setTimeout(() => {
      setIsBearThinking(false);
      const prev = gameRef.current;
      if (prev.turn !== 'bear' || prev.winner) return;

      const top = prev.discardPile[prev.discardPile.length - 1];
      let nextDraw = prev.drawPile;
      let nextDiscard = [...prev.discardPile];
      let nextBearHand = [...prev.bearHand];
      let nextPlayerHand = [...prev.playerHand];
      let nextCalledUno = prev.playerCalledUno;

      let move = chooseBearMove(nextBearHand, top, prev.activeColor, nextPlayerHand.length);
      let drewFirst = false;

      if (!move) {
        const res = drawFromPiles(nextDraw, nextDiscard, 1);
        nextDraw = res.drawPile;
        nextDiscard = res.discardPile;
        if (res.drawn.length > 0) {
          const drawnCard = res.drawn[0];
          nextBearHand = [...nextBearHand, drawnCard];
          if (isCardPlayable(drawnCard, top, prev.activeColor)) {
            drewFirst = true;
            move = chooseBearMove([drawnCard], top, prev.activeColor, nextPlayerHand.length);
          }
        }
      }

      if (!move) {
        const nextState = {
          ...prev,
          drawPile: nextDraw,
          discardPile: nextDiscard,
          bearHand: nextBearHand,
          turn: 'player',
          turnSeq: prev.turnSeq + 1,
          statusBanner: `${PET_CONFIG.petName} drew a card — your turn!`,
        };
        gameRef.current = nextState;
        setGame(nextState);
        playCardFlip();
        triggerBearReaction(null, 'Hmm, no match... drawing a card! Your turn, Honey 🃏');
        return;
      }

      const { card, chosenColor } = move;
      nextBearHand = nextBearHand.filter((c) => c.id !== card.id);
      nextDiscard = [...nextDiscard, card];
      const nextColor = card.kind === 'wild' ? chosenColor : card.color;

      // Check Bear win
      if (nextBearHand.length === 0) {
        const nextState = {
          ...prev,
          drawPile: nextDraw,
          discardPile: nextDiscard,
          bearHand: nextBearHand,
          activeColor: nextColor,
          winner: 'bear',
          statusBanner: `${PET_CONFIG.petName} won this round! 🧸`,
        };
        gameRef.current = nextState;
        setGame(nextState);
        playCoinChime();
        triggerBearReaction(
          'smug',
          `Yay! Bear champion! Here's a cozy prize for playing, ${PET_CONFIG.ownerName}! 🏆💕`
        );
        if (!rewardAwardedRef.current) {
          rewardAwardedRef.current = true;
          onGameComplete('loss');
        }
        return;
      }

      const effect = getCardEffect(card, 'bear');
      if (effect.drawCount > 0) {
        const hit = drawFromPiles(nextDraw, nextDiscard, effect.drawCount);
        nextDraw = hit.drawPile;
        nextDiscard = hit.discardPile;
        nextPlayerHand = [...nextPlayerHand, ...hit.drawn];
        nextCalledUno = false;
      }

      const bearAtUno = nextBearHand.length === 1;
      let nextReact = null;
      let nextSpeech = '';
      let banner = '';

      if (bearAtUno && effect.drawCount > 0) {
        nextReact = 'smug';
        nextSpeech = 'BEAR-UNO! 🐻 Hehe, draw up!';
        banner = `BEAR-UNO! You drew +${effect.drawCount} — ${PET_CONFIG.petName} goes again!`;
      } else if (bearAtUno) {
        nextReact = 'smug';
        nextSpeech = 'BEAR-UNO! 🐻';
        banner =
          effect.nextTurn === 'bear'
            ? `BEAR-UNO! ${PET_CONFIG.petName} goes again!`
            : `BEAR-UNO! ${PET_CONFIG.petName} has 1 card left!`;
      } else if (effect.drawCount > 0) {
        nextReact = 'smug';
        nextSpeech = 'Hehe, draw up!';
        banner = `You drew +${effect.drawCount}! ${PET_CONFIG.petName} goes again!`;
      } else if (effect.nextTurn === 'bear') {
        nextReact = 'smug';
        nextSpeech =
          card.value === 'reverse'
            ? 'Reverse! That means I go again! ⇄'
            : 'Skipped! Bear gets another turn~ 🐻';
        banner = `${PET_CONFIG.petName} played ${card.value === 'reverse' ? 'Reverse' : 'Skip'} — goes again!`;
      } else if (card.kind === 'wild') {
        nextReact = 'squish';
        nextSpeech = `Wild card! Let's play ${COLOR_THEMES[nextColor].short}! 🌈`;
        banner = `${PET_CONFIG.petName} chose ${COLOR_THEMES[nextColor].short} — your turn!`;
      } else {
        nextSpeech = drewFirst
          ? 'Ooh lucky draw!! Your turn, Honey 🍀'
          : `Your turn, ${PET_CONFIG.ownerName}! ✨`;
        banner = 'Your turn! Tap a glowing card ✨';
      }

      const nextState = {
        ...prev,
        drawPile: nextDraw,
        discardPile: nextDiscard,
        bearHand: nextBearHand,
        playerHand: nextPlayerHand,
        activeColor: nextColor,
        playerCalledUno: nextCalledUno,
        turn: effect.nextTurn,
        turnSeq: prev.turnSeq + 1,
        statusBanner: banner,
      };
      gameRef.current = nextState;
      setGame(nextState);

      if (bearAtUno) {
        playUnoFanfare();
      } else if (effect.drawCount > 0 || effect.nextTurn === 'bear' || card.kind === 'wild') {
        playCardSpecial();
      } else {
        playCardFlip();
      }

      if (nextReact || nextSpeech) {
        triggerBearReaction(nextReact, nextSpeech);
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [game.turn, game.turnSeq, game.winner, onGameComplete, triggerBearReaction]);

  const handleRematch = () => {
    const ok = onRequestRematch();
    if (!ok) {
      setRematchWarning(`${PET_CONFIG.petName} needs 10 Energy — let him nap first! 🌙`);
      return;
    }
    setRematchWarning('');
    rewardAwardedRef.current = false;
    setPendingWildCard(null);
    const fresh = createInitialSession();
    gameRef.current = fresh;
    setGame(fresh);
    triggerBearReaction('squish', `Yay, rematch!! Good luck, ${PET_CONFIG.ownerName}! 🃏✨`);
  };

  const activeTheme = COLOR_THEMES[game.activeColor] || COLOR_THEMES.red;
  const showUnoButton = game.playerHand.length === 2 && !game.winner;
  const bearAnimClass =
    bearReaction === 'shake'
      ? 'animate-bear-shake'
      : bearReaction === 'smug'
        ? 'animate-bear-smug'
        : bearReaction === 'squish'
          ? 'animate-bear-squish'
          : 'animate-bear-breathe';

  const visibleBearCards = Math.min(game.bearHand.length, 7);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bear-Uno Card Game"
      className="animate-tray-slide absolute inset-0 z-50 flex flex-col overflow-hidden bg-[#EAF5EC] text-[#4E3830]"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 44%, #F4FBF5 0%, #E1F1E4 62%, #D1E7D7 100%)',
      }}
    >
      {/* Top Game Header */}
      <div className="safe-pt-bar flex shrink-0 items-center justify-between border-b border-[#C5DEC9] bg-[#FFFBF5]/95 px-3.5 pb-2">
        <div className="flex items-center gap-2">
          <span className="font-display text-[16px] font-bold text-[#5A3D32]">
            🃏 Bear-Uno
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
              game.turn === 'player' && !game.winner
                ? 'bg-[#FFE5EC] text-[#B34361]'
                : 'bg-[#E5ECFF] text-[#4C5594]'
            }`}
          >
            {game.winner
              ? game.winner === 'player'
                ? 'You Won! 🎉'
                : 'Round Over'
              : game.turn === 'player'
                ? 'Your Turn'
                : 'Bear’s Turn'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="font-display rounded-full border border-[#F2D28B] bg-[#FFF7DA] px-2 py-0.5 text-[11px] font-bold text-[#8E5B17]">
            🍯 {honeyCoins}
          </span>
          <button
            type="button"
            onClick={() => {
              onToggleMute();
              playSoftTap();
            }}
            aria-label={isMuted ? 'Unmute sound effects' : 'Mute sound effects'}
            aria-pressed={isMuted}
            title={isMuted ? 'Sound off' : 'Sound on'}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#EBD5C1] bg-white text-[13px] text-[#7A5545] transition-transform active:scale-90"
          >
            {isMuted ? '🔇' : '🔊'}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Exit Bear-Uno"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#F5E4D6] text-xs font-bold text-[#7C5A4B] transition-transform active:scale-90"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Opponent Zone: Outfitted Ko Ko Bear + Speech Bubble + Face-Down Hand */}
      <div className="relative flex shrink-0 flex-col items-center px-3 pt-2 pb-1">
        <div className="flex w-full items-center justify-center gap-2.5">
          {/* Outfitted Ko Ko Bear Avatar */}
          <div className="relative shrink-0 pt-2">
            <div key={`${bearReaction || 'idle'}-${bearReactionKey}`} className={bearAnimClass}>
              <div className="relative inline-block">
                <img
                  src="/assets/bear.png"
                  alt={PET_CONFIG.petName}
                  draggable={false}
                  className="block h-[108px] w-auto object-contain drop-shadow-[0_4px_6px_rgba(92,64,52,0.18)]"
                />
                <BearOutfitOverlay
                  equipped={wardrobe?.equipped}
                  customShirts={wardrobe?.customShirts || []}
                  isSleeping={false}
                />
              </div>
            </div>
          </div>

          {/* Speech Bubble + Bear Card Count */}
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div
              key={bearSpeech}
              className="animate-bubble-pop relative rounded-2xl border-2 border-[#EED2BC] bg-[#FFFDFA]/96 px-3 py-2 text-[12px] font-bold leading-snug text-[#5B3E34] shadow-sm"
            >
              {bearSpeech}
              {isBearThinking && (
                <span className="ml-1 inline-block animate-pulse text-[#A68473]">...</span>
              )}
              <span className="absolute -left-[7px] top-4 h-3 w-3 rotate-45 border-b-2 border-l-2 border-[#EED2BC] bg-[#FFFDFA]" />
            </div>

            {/* Face-down fan + Card Count Pill */}
            <div className="flex items-center gap-2 pl-1">
              <div className="flex items-center -space-x-3.5" aria-hidden="true">
                {Array.from({ length: visibleBearCards }).map((_, idx) => (
                  <UnoCardBack
                    key={idx}
                    size="sm"
                    className="shadow-xs"
                  />
                ))}
              </div>
              <span
                className={`font-display rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                  game.bearHand.length === 1
                    ? 'animate-uno-pulse border-[#F28CA4] bg-[#FFE0E8] text-[#B83254]'
                    : 'border-[#C6DFCA] bg-white/85 text-[#526D58]'
                }`}
              >
                {game.bearHand.length === 1
                  ? '1 card • BEAR-UNO!'
                  : `${game.bearHand.length} cards`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Center Felt Table: Draw Pile + Discard Pile + Active Color */}
      <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-4">
        {/* Status Banner */}
        <div
          className="mb-3 rounded-full border px-3.5 py-1 text-center text-[11.5px] font-bold shadow-xs transition-colors"
          style={{
            backgroundColor: activeTheme.soft,
            borderColor: `${activeTheme.bg}88`,
            color: activeTheme.text,
          }}
        >
          {game.statusBanner}
        </div>

        {/* Draw & Discard Piles */}
        <div className="flex items-center justify-center gap-7">
          {/* Draw Pile Button */}
          <button
            type="button"
            onClick={handlePlayerDraw}
            disabled={game.turn !== 'player' || Boolean(game.winner) || Boolean(game.drewPlayableCardId)}
            aria-label="Draw a card"
            className={`group relative flex cursor-pointer flex-col items-center transition-transform active:scale-95 disabled:cursor-default ${
              game.turn === 'player' && !hasAnyPlayable && !game.winner
                ? 'animate-uno-pulse'
                : ''
            }`}
          >
            {/* Stacked depth cards underneath */}
            <div className="relative">
              <div className="absolute left-1 top-1 h-[108px] w-[74px] rounded-[15px] bg-[#462E26]/45" />
              <UnoCardBack
                size="lg"
                className={
                  game.turn === 'player' && !hasAnyPlayable && !game.winner
                    ? 'ring-4 ring-[#FFE082] shadow-[0_0_20px_rgba(244,193,68,0.65)]'
                    : ''
                }
              />
            </div>
            <span className="font-display mt-1.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[10.5px] font-bold text-[#6E4D3F] shadow-xs">
              Draw ({game.drawPile.length})
            </span>
          </button>

          {/* Discard Pile */}
          <div className="relative flex flex-col items-center">
            <div className="relative">
              {prevDiscard && (
                <div className="pointer-events-none absolute inset-0 rotate-6 opacity-55">
                  <UnoCard card={prevDiscard} size="lg" />
                </div>
              )}
              <div key={topDiscard.id} className="animate-bubble-pop relative -rotate-3">
                <UnoCard card={topDiscard} size="lg" />
              </div>
            </div>

            {/* Active Color Pill */}
            <div className="mt-1.5 flex items-center gap-1.5 rounded-full border border-white/90 bg-white/90 px-2.5 py-0.5 shadow-xs">
              <span
                className="h-3 w-3 rounded-full border border-black/15"
                style={{ backgroundColor: activeTheme.bg }}
              />
              <span className="font-display text-[10.5px] font-bold text-[#5A3E34]">
                {activeTheme.short}
              </span>
            </div>
          </div>
        </div>

        {/* Pass Turn helper button if Honey drew a playable card */}
        {game.turn === 'player' && game.drewPlayableCardId && !game.winner && (
          <button
            type="button"
            onClick={handlePassAfterDraw}
            className="font-display mt-3 cursor-pointer rounded-full border-2 border-[#D9C4B0] bg-white px-4 py-1 text-[12px] font-bold text-[#6E4E40] shadow-xs transition-transform active:scale-95"
          >
            Keep Card &amp; Pass Turn →
          </button>
        )}

        {/* Floating "UNO!" Button when Honey is down to 2 cards */}
        {showUnoButton && (
          <div className="absolute bottom-2 right-3.5 z-20">
            <button
              type="button"
              onClick={handleCallUno}
              disabled={game.playerCalledUno}
              className={`font-display cursor-pointer rounded-full border-2 px-4 py-2 text-[14px] font-bold tracking-wide shadow-lg transition-all active:scale-95 ${
                game.playerCalledUno
                  ? 'border-[#7CCB9B] bg-[#D8F5E3] text-[#2D754A]'
                  : 'animate-uno-pulse border-[#FFF8DC] bg-[#F36D82] text-white shadow-[0_6px_18px_rgba(243,109,130,0.5)]'
              }`}
            >
              {game.playerCalledUno ? 'UNO Called! ✓' : 'UNO! 🐻'}
            </button>
          </div>
        )}
      </div>

      {/* Bottom Player Hand Zone (Smooth Thumb Horizontal Scroll, Zero Page Overflow) */}
      <div className="safe-pb-dock shrink-0 border-t border-[#C4DEC8] bg-[#FFFBF5]/96 pt-2">
        <div className="mb-1 flex items-center justify-between px-3.5">
          <span className="font-display text-[12.5px] font-bold text-[#5A3D32]">
            {PET_CONFIG.ownerName}&rsquo;s Hand ({game.playerHand.length})
          </span>
          <span className="text-[11px] font-semibold text-[#8E6D5D]">
            {game.winner
              ? 'Game finished!'
              : game.turn !== 'player'
                ? `${PET_CONFIG.petName} is thinking...`
                : hasAnyPlayable
                  ? 'Tap a glowing card'
                  : 'No match — tap Draw!'}
          </span>
        </div>

        {/* Thumb-friendly horizontally scrollable card strip */}
        <div className="no-scrollbar flex w-full min-w-0 items-end gap-2 overflow-x-auto px-3.5 pt-4 pb-2">
          {game.playerHand.map((card) => {
            const canPlay = playableIds.has(card.id);
            return (
              <UnoCard
                key={card.id}
                card={card}
                playable={canPlay}
                onClick={() => handlePlayerCardClick(card)}
              />
            );
          })}
        </div>
      </div>

      {/* Wild Color Picker Modal */}
      {pendingWildCard && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#231B36]/45 p-5 backdrop-blur-[2px]">
          <div className="animate-bubble-pop w-full max-w-[300px] rounded-[28px] border-2 border-[#F1D2BA] bg-[#FFFBF5] p-4 text-center shadow-2xl">
            <h3 className="font-display text-[17px] font-bold text-[#5A3D32]">
              Pick Next Color 🌈
            </h3>
            <p className="mt-0.5 text-[11.5px] font-semibold text-[#9A7968]">
              {pendingWildCard.value === 'wild4'
                ? `${PET_CONFIG.petName} will draw +4 cards!`
                : 'Choose the active color'}
            </p>
            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              {UNO_COLORS.map((col) => {
                const th = COLOR_THEMES[col];
                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => handleWildColorPick(col)}
                    className="font-display cursor-pointer rounded-2xl border-2 border-white py-3 text-[14px] font-bold text-white shadow-md transition-transform active:scale-95"
                    style={{
                      backgroundColor: th.bg,
                      boxShadow: `0 4px 0 ${th.border}`,
                    }}
                  >
                    {th.short}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Win / Loss Rewards Overlay */}
      {game.winner && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#231B36]/45 p-5 backdrop-blur-[2px]">
          <div className="animate-bubble-pop w-full max-w-[310px] rounded-[30px] border-2 border-[#F1D2BA] bg-[#FFFBF5] p-5 text-center shadow-2xl">
            <div className="text-[36px] leading-none">
              {game.winner === 'player' ? '🏆🎉' : '🧸💛'}
            </div>
            <h3 className="font-display mt-2 text-[20px] font-bold text-[#5A3D32]">
              {game.winner === 'player'
                ? `You Beat ${PET_CONFIG.petName}!`
                : `${PET_CONFIG.petName} Wins!`}
            </h3>
            <p className="mt-1 rounded-2xl bg-[#FFF3E6] px-3 py-2 text-[12.5px] font-bold text-[#7A5444]">
              &ldquo;{bearSpeech}&rdquo;
            </p>

            {/* Reward Pills */}
            <div className="mt-3 flex items-center justify-center gap-2">
              <span className="font-display rounded-full border border-[#F2D082] bg-[#FFF5D4] px-3 py-1 text-[13px] font-bold text-[#8E5B17]">
                +{game.winner === 'player' ? 30 : 10} 🍯 Coins
              </span>
              <span className="font-display rounded-full border border-[#F5B4C6] bg-[#FFE6EE] px-3 py-1 text-[13px] font-bold text-[#9C3E58]">
                +{game.winner === 'player' ? 25 : 15} 💗 Happy
              </span>
            </div>

            {rematchWarning && (
              <p className="mt-2.5 text-[11.5px] font-bold text-[#D95B74]">
                {rematchWarning}
              </p>
            )}

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleRematch}
                disabled={energy < GAME_ENERGY_COST}
                className="font-display w-full cursor-pointer rounded-2xl border-2 border-[#EC9EB4] bg-[#FFB8CB] py-2.5 text-[14px] font-bold text-[#692B40] shadow-[0_3px_0_#DE89A1] transition-all active:translate-y-[2px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-55"
              >
                {energy < GAME_ENERGY_COST
                  ? 'Need 10 Energy to Rematch 🌙'
                  : `Rematch (-${GAME_ENERGY_COST} ⚡)`}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="font-display w-full cursor-pointer rounded-2xl border-2 border-[#EED3BC] bg-white py-2 text-[13px] font-bold text-[#7A5848] transition-transform active:scale-95"
              >
                Back to Cozy Room
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
