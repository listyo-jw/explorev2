// ── Types ─────────────────────────────────────────────────────────────────────

export interface ItemContext {
  itemId: string;
  title: string;
  price: number;
  imageUrl: string;
}

export interface ChatMessage {
  id: string;
  senderId: 'me' | string;
  text: string;
  timestamp: Date;
  read: boolean;
  itemContext?: ItemContext;
}

export interface Conversation {
  id: string;
  userId: string;
  userName: string;
  userHandle: string;
  userAvatar: string;
  userCity?: string;
  isLive: boolean;
  mutuals?: number;
  unreadCount: number;
  messages: ChatMessage[];
  lastMessage?: ChatMessage;
  draftMessage?: string;
  itemContext?: ItemContext;
}

// ── All chat users (merged: sidebar following + extra + suggested + listing sellers) ──

export const ALL_CHAT_USERS = [
  // Following – primary 5
  { id: 'taylor',  name: 'Taylor K.',     handle: '@taylor_k',  avatar: 'https://images.unsplash.com/photo-1767439567636-792a76f6e4b7?w=80&h=80&fit=crop&crop=face', isLive: true,  mutuals: 18 },
  { id: 'chloe',   name: 'Chloe W.',      handle: '@chloe_w',   avatar: 'https://images.unsplash.com/photo-1752859951149-7d3fc700a7ec?w=80&h=80&fit=crop&crop=face', isLive: false, mutuals: 14 },
  { id: 'alex',    name: 'Alex F.',       handle: '@alex_f',    avatar: 'https://images.unsplash.com/photo-1770364019741-3518f4f05513?w=80&h=80&fit=crop&crop=face', isLive: true,  mutuals: 7  },
  { id: 'james',   name: 'James R.',      handle: '@james_r',   avatar: 'https://images.unsplash.com/photo-1672685667592-0392f458f46f?w=80&h=80&fit=crop&crop=face', isLive: false, mutuals: 5  },
  { id: 'maya',    name: 'Maya T.',       handle: '@maya_t',    avatar: 'https://images.unsplash.com/photo-1737678812331-4250eb3efd1b?w=80&h=80&fit=crop&crop=face', isLive: false, mutuals: 3  },
  // Following – extra 5
  { id: 'sara',    name: 'Sara M.',       handle: '@sara_m',    avatar: 'https://images.unsplash.com/photo-1623594675959-02360202d4d6?w=80&h=80&fit=crop&crop=face', isLive: false, mutuals: 9  },
  { id: 'bob',     name: 'Bob N.',        handle: '@bob_n',     avatar: 'https://images.unsplash.com/photo-1699811251159-705098943f30?w=80&h=80&fit=crop&crop=face', isLive: true,  mutuals: 8  },
  { id: 'dev',     name: 'Dev P.',        handle: '@dev_p',     avatar: 'https://images.unsplash.com/photo-1686543971025-15aa01b5f7c7?w=80&h=80&fit=crop&crop=face', isLive: false, mutuals: 6  },
  { id: 'mike',    name: 'Mike R.',       handle: '@mike_r',    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=80&h=80&fit=crop&crop=face', isLive: false, mutuals: 4  },
  { id: 'rachel',  name: 'Rachel T.',     handle: '@rachel_t',  avatar: 'https://images.unsplash.com/photo-1652471949169-9c587e8898cd?w=80&h=80&fit=crop&crop=face', isLive: false, mutuals: 2  },
  // Suggested / listing sellers
  { id: 'david',   name: 'David K.',      handle: '@david_k',   avatar: 'https://images.unsplash.com/photo-1627161684850-52a7d958f8d7?w=80&h=80&fit=crop&crop=face', isLive: true,  mutuals: 11 },
  { id: 'kevin',   name: 'Kevin H.',      handle: '@kevin_h',   avatar: 'https://images.unsplash.com/photo-1581065178026-390bc4e78dad?w=80&h=80&fit=crop&crop=face', isLive: false, mutuals: 8  },
  { id: 'jamesw',  name: 'James W.',      handle: '@james_w',   avatar: 'https://images.unsplash.com/photo-1719257751404-1dea075324bd?w=80&h=80&fit=crop&crop=face', isLive: true,  mutuals: 5  },
  { id: 'carlos',  name: 'Carlos M.',     handle: '@carlos_m',  avatar: 'https://images.unsplash.com/photo-1545701065-c996066630d9?w=80&h=80&fit=crop&crop=face', isLive: false, mutuals: 4  },
  { id: 'emma',    name: 'Emma L.',       handle: '@emma_l',    avatar: 'https://images.unsplash.com/photo-1525786210598-d527194d3e9a?w=80&h=80&fit=crop&crop=face', isLive: false, mutuals: 2  },
  // Extra listing sellers from activity feed
  { id: 'sarah',   name: 'Sarah M.',      handle: '@sarah_m',   avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&h=80&fit=crop&crop=face', isLive: true,  mutuals: 0  },
  { id: 'rachel2', name: 'Rachel T.',     handle: '@rachel_t2', avatar: 'https://images.unsplash.com/photo-1652471949169-9c587e8898cd?w=80&h=80&fit=crop&crop=face', isLive: false, mutuals: 0  },
];

// ── Helper to build timestamp relative to now ────────────────────────────────

const ago = (minutes: number): Date => new Date(Date.now() - minutes * 60 * 1000);

// ── Mock conversations ────────────────────────────────────────────────────────

export const INITIAL_CONVERSATIONS: Conversation[] = [
  // ── 1. Taylor Kim — 2 unread, listing inquiry thread ──────────────────────
  {
    id: 'conv-taylor',
    userId: 'taylor',
    userName: 'Taylor K.',
    userHandle: '@taylor_k',
    userAvatar: 'https://images.unsplash.com/photo-1767439567636-792a76f6e4b7?w=80&h=80&fit=crop&crop=face',
    userCity: 'Austin, TX',
    isLive: true,
    mutuals: 18,
    unreadCount: 2,
    itemContext: {
      itemId: '1',
      title: '⚡️ MacBook Pro 2024',
      price: 1200,
      imageUrl: 'https://images.unsplash.com/photo-1629491697442-7d67fc25d897?w=200&h=140&fit=crop',
    },
    messages: [
      { id: 'm1',  senderId: 'me',     text: 'Hey! Is the MacBook Pro still available?',   timestamp: ago(300), read: true },
      { id: 'm2',  senderId: 'taylor', text: 'Yes it is! Just listed it yesterday 🙌',      timestamp: ago(285), read: true },
      { id: 'm3',  senderId: 'me',     text: "What's the lowest you'd go? Looking for around $1,050.", timestamp: ago(200), read: true },
      { id: 'm4',  senderId: 'taylor', text: 'Best I can do is $1,100. It\'s basically brand new.', timestamp: ago(190), read: true },
      { id: 'm5',  senderId: 'me',     text: "Deal! Can we meet tomorrow around downtown?", timestamp: ago(120), read: true },
      { id: 'm6',  senderId: 'taylor', text: 'Sure, downtown works for me!',                timestamp: ago(35),  read: false },
      { id: 'm7',  senderId: 'taylor', text: 'How about 2pm at the Whole Foods on Lamar?', timestamp: ago(30),  read: false },
    ],
  },

  // ── 2. Bob Nguyen — 3 unread, guitar offer ────────────────────────────────
  {
    id: 'conv-bob',
    userId: 'bob',
    userName: 'Bob N.',
    userHandle: '@bob_n',
    userAvatar: 'https://images.unsplash.com/photo-1699811251159-705098943f30?w=80&h=80&fit=crop&crop=face',
    userCity: 'Cedar Park, TX',
    isLive: true,
    mutuals: 8,
    unreadCount: 3,
    itemContext: {
      itemId: '2',
      title: 'Vintage Fender Stratocaster Guitar',
      price: 800,
      imageUrl: 'https://images.unsplash.com/photo-1589779256106-c7bd1c5a6927?w=200&h=140&fit=crop',
    },
    messages: [
      { id: 'm1',  senderId: 'me',     text: 'Hey Bob, interested in the Fender Strat!',  timestamp: ago(480), read: true  },
      { id: 'm2',  senderId: 'bob',    text: "It's in great shape, barely touched since 2021.", timestamp: ago(460), read: true },
      { id: 'm3',  senderId: 'me',     text: 'Would you take $750?',                        timestamp: ago(400), read: true  },
      { id: 'm4',  senderId: 'bob',    text: 'I can do $780, final offer.',                 timestamp: ago(380), read: true  },
      { id: 'm5',  senderId: 'bob',    text: 'I can show you this weekend if you want to try it out.', timestamp: ago(60),  read: false },
      { id: 'm6',  senderId: 'bob',    text: 'Saturday afternoon work for you?',            timestamp: ago(45),  read: false },
      { id: 'm7',  senderId: 'bob',    text: 'Or Sunday is fine too 👍',                    timestamp: ago(20),  read: false },
    ],
  },

  // ── 3. Alex Ford — 1 unread ───────────────────────────────────────────────
  {
    id: 'conv-alex',
    userId: 'alex',
    userName: 'Alex F.',
    userHandle: '@alex_f',
    userAvatar: 'https://images.unsplash.com/photo-1770364019741-3518f4f05513?w=80&h=80&fit=crop&crop=face',
    userCity: 'Round Rock, TX',
    isLive: true,
    mutuals: 7,
    unreadCount: 1,
    messages: [
      { id: 'm1', senderId: 'alex', text: 'Hey! Saw you liked my GoPro listing 👀',        timestamp: ago(90),  read: false },
    ],
  },

  // ── 4. Chloe Wu — 0 unread ────────────────────────────────────────────────
  {
    id: 'conv-chloe',
    userId: 'chloe',
    userName: 'Chloe W.',
    userHandle: '@chloe_w',
    userAvatar: 'https://images.unsplash.com/photo-1752859951149-7d3fc700a7ec?w=80&h=80&fit=crop&crop=face',
    userCity: 'Pflugerville, TX',
    isLive: false,
    mutuals: 14,
    unreadCount: 0,
    messages: [
      { id: 'm1', senderId: 'me',    text: 'Got the iPad, it\'s perfect — thank you!',     timestamp: ago(2880), read: true },
      { id: 'm2', senderId: 'chloe', text: 'So glad! Enjoy it 🎉 Let me know if you need anything.', timestamp: ago(2820), read: true },
    ],
  },

  // ── 5. James Rivera — 0 unread ────────────────────────────────────────────
  {
    id: 'conv-james',
    userId: 'james',
    userName: 'James R.',
    userHandle: '@james_r',
    userAvatar: 'https://images.unsplash.com/photo-1672685667592-0392f458f46f?w=80&h=80&fit=crop&crop=face',
    userCity: 'Austin, TX',
    isLive: false,
    mutuals: 5,
    unreadCount: 0,
    messages: [
      { id: 'm1', senderId: 'james', text: 'Is the Fender Twin Reverb amp still listed?',  timestamp: ago(4320), read: true },
      { id: 'm2', senderId: 'me',    text: 'Sorry, just sold it an hour ago!',              timestamp: ago(4300), read: true },
      { id: 'm3', senderId: 'james', text: 'Dang! No worries, thanks for getting back to me.', timestamp: ago(4280), read: true },
    ],
  },

  // ── 6. Sara Mitchell — 0 unread ───────────────────────────────────────────
  {
    id: 'conv-sara',
    userId: 'sara',
    userName: 'Sara M.',
    userHandle: '@sara_m',
    userAvatar: 'https://images.unsplash.com/photo-1623594675959-02360202d4d6?w=80&h=80&fit=crop&crop=face',
    userCity: 'Georgetown, TX',
    isLive: false,
    mutuals: 9,
    unreadCount: 0,
    messages: [
      { id: 'm1', senderId: 'me',    text: 'Love your listings! Anything new coming up?',  timestamp: ago(7200), read: true },
      { id: 'm2', senderId: 'sara',  text: 'Thanks! Just posted some camera gear, check it out 📷', timestamp: ago(7100), read: true },
    ],
  },

  // ── 7. David K. — 0 unread ────────────────────────────────────────────────
  {
    id: 'conv-david',
    userId: 'david',
    userName: 'David K.',
    userHandle: '@david_k',
    userAvatar: 'https://images.unsplash.com/photo-1627161684850-52a7d958f8d7?w=80&h=80&fit=crop&crop=face',
    userCity: 'Pflugerville, TX',
    isLive: true,
    mutuals: 11,
    unreadCount: 0,
    messages: [
      { id: 'm1', senderId: 'david', text: 'Hey, following up on the iPad Air',            timestamp: ago(10080), read: true },
      { id: 'm2', senderId: 'me',    text: 'Still available! $430 firm.',                  timestamp: ago(10000), read: true },
      { id: 'm3', senderId: 'david', text: 'Deal, I\'ll take it. When can we meet?',       timestamp: ago(9900),  read: true },
      { id: 'm4', senderId: 'me',    text: 'Tomorrow evening works, South Austin?',        timestamp: ago(9800),  read: true },
      { id: 'm5', senderId: 'david', text: 'Perfect, see you then 🤝',                     timestamp: ago(9750),  read: true },
    ],
  },
];