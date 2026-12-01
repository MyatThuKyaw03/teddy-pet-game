/**
 * Edit Ko Ko Bear's names, speech bubbles, and snacks right here!
 * Everything in the app reads from this single file.
 */

export const PET_CONFIG = {
  petName: 'Ko Ko Bear',
  ownerName: 'Honey',
};

export const SNACKS = [
  {
    id: 'strawberry-cake',
    name: 'Strawberry Cake',
    emoji: '🍰',
    hunger: 28,
    happiness: 12,
    cost: 8,
    accent: '#FFD9E2',
    border: '#F7B5C6',
    reaction: 'Nom nom! Strawberry cake is almost as sweet as you, Honey! 🍓',
  },
  {
    id: 'boba-tea',
    name: 'Boba Tea',
    emoji: '🧋',
    hunger: 20,
    happiness: 16,
    cost: 10,
    accent: '#F5E3D3',
    border: '#E4C1A3',
    reaction: 'Slurp~ chewy boba pearls! Ko Ko Bear is doing a happy dance! ✨',
  },
  {
    id: 'honey-toast',
    name: 'Honey Toast',
    emoji: '🍯',
    hunger: 25,
    happiness: 10,
    cost: 5,
    accent: '#FFF0C4',
    border: '#F3D27A',
    reaction: 'Warm golden honey toast! Named after my favorite person, Honey! 💛',
  },
  {
    id: 'ice-cream',
    name: 'Ice Cream',
    emoji: '🍦',
    hunger: 18,
    happiness: 18,
    cost: 8,
    accent: '#E3F3FF',
    border: '#B8DCF8',
    reaction: 'Ooh chilly & creamy! Wanna share a scoop, Honey? 🍦💕',
  },
];

export const MESSAGES = {
  welcome: [
    'Hi Honey! Ko Ko Bear is so happy you came to visit! 🧸',
    'Ko Ko Bear says you’re the cutest 💕',
    'Welcome back to our cozy room, Honey! ✨',
  ],

  welcomeBack: [
    'I missed you, Honey! Come give Ko Ko Bear a big squish! 🥺💕',
    'You’re back, Honey! I was counting the minutes~ 🧸',
    'I missed you so much, Honey! Let’s have a cozy snack together! 🍯',
  ],

  pet: [
    'I missed you, Honey!',
    "Ko Ko Bear says you're the cutest",
    'Hehe, that tickles, Honey! Give me more squishes! 💕',
    'Best head pats in the whole wide world~ 🧸✨',
    'My little stitched heart is doing flip-flops for you, Honey!',
    'Softest cuddles ever! Never stop, Honey 💗',
    'You make Ko Ko Bear the happiest little bear! 🍯',
    'Sending you a thousand bear hugs, Honey! 🤗',
  ],

  sleepyPet: [
    'Mmm... sleepy cuddles, Honey... zzz 💤',
    'Soft pat... sweet dreams about Honey... 🌙',
    '*cozy bear purr* ...five more minutes, Honey... 💤',
  ],

  feed: [
    'Nom nom nom! Thank you for the yummy treat, Honey! 🍰',
    'My tummy is so happy now! Ko Ko Bear loves you! 💛',
    'Best chef ever, Honey! *happy bear wiggle* ✨',
  ],

  sleep: [
    'Nighty night, Honey... turning off the cozy lamp 🌙',
    'Tucking my paws in... sweet dreams, Honey! 💤',
    'Time for a cozy bear nap~ wake me whenever you want! ✨',
  ],

  wake: [
    'Good morning, Honey! *big bear stretch* ☀️',
    'All rested and ready for cuddles, Honey! 🧸💛',
    "I dreamed about eating honey toast with you! Ko Ko Bear says you're the cutest 💕",
  ],

  lowHunger: [
    'My tummy just went grumble-rumble, Honey... snack time? 🍰',
    'Psst Honey... a tiny bite of Honey Toast sounds amazing right now 🍯',
    'Ko Ko Bear’s paws are empty... could we open the snack tray? 🥺',
  ],

  lowEnergy: [
    '*big bear yawn* My eyelids feel cozy and heavy, Honey... 🌙',
    'Can we turn off the lamp for a little nap, Honey? 💤',
    'Sleepy bear mode activated... cuddle nap time? 🧸',
  ],

  lowHappiness: [
    'I missed you, Honey! Can Ko Ko Bear have a tiny squish? 🥺💕',
    'Need a little tummy rub from Honey to recharge my smiles! 💗',
    'Tap my belly for instant bear giggles, Honey! 🧸',
  ],

  noCoins: [
    'Give Ko Ko Bear a few pets to find hidden Honey Coins! 🍯💕',
  ],

  customShirt: [
    'WHOA!! You designed this shirt just for me, Honey?! Best stylist ever! 🎨💕',
    'Wearing Honey’s handmade custom tee! Ko Ko Bear is never taking this off! 👕✨',
    'Look at my one-of-a-kind tee! Ko Ko Bear says you’re the cutest artist! 🧸💗',
  ],

  needCoinsWardrobe: [
    'Need a few more Honey Coins for that one! Give Ko Ko Bear some cuddles to earn more 🍯💕',
  ],

  tooSleepyToPlay: [
    'Too sleepy for Bear-Uno right now, Honey... let me take a cozy nap first! 🌙💤',
    '*big yawn* My paws need 10 Energy to shuffle cards! Tuck me in for a quick nap? 💤',
  ],
};

export function pickRandom(list, lastMessage = '') {
  if (!list || list.length === 0) return '';
  if (list.length === 1) return list[0];
  const filtered = list.filter((msg) => msg !== lastMessage);
  const pool = filtered.length > 0 ? filtered : list;
  return pool[Math.floor(Math.random() * pool.length)];
}
