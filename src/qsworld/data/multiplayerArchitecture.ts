export interface MultiplayerOptionSpec {
  id: string;
  nameBn: string;
  nameEn: string;
  transportBn: string;
  transportEn: string;
  securityBn: string;
  securityEn: string;
  costBn: string;
  costEn: string;
  bestForBn: string;
  bestForEn: string;
}

export const MULTIPLAYER_ARCHITECTURE_SPECS: MultiplayerOptionSpec[] = [
  {
    id: 'firebase_rtdb',
    nameBn: 'Firebase Realtime DB / Firestore (সুপারিশকৃত ধাপ ১)',
    nameEn: 'Firebase Realtime DB / Firestore (Recommended Phase 4)',
    transportBn: 'HTTPS + Persistent WebSocket listener, স্বয়ংক্রিয় অফলাইন ক্যাশ সহ',
    transportEn: 'Managed WebSocket listeners + TLS with built-in offline cache',
    securityBn:
      'Firebase Anonymous/Google Auth + কঠোর Firestore Security Rules (রুম মেম্বারশিপ ও স্কিমা ভ্যালিডেশন), ফ্রন্টএন্ডে কোনো প্রাইভেট অ্যাডমিন কী থাকবে না।',
    securityEn:
      'Firebase Auth + server-enforced Firestore Security Rules validating room membership, write rates, and payload schemas—zero private keys in client.',
    costBn:
      'ফ্রি Spark/Blaze কোটায় শুরু করা যায়; প্রতি-সেকেন্ড রিয়েল-টাইম রাইট থ্রটল করে (যেমন ৩-৫ Hz বা শুধুমাত্র কো-অপ ট্রিগার) খরচ প্রায় শূন্য রাখা সম্ভব।',
    costEn:
      'Starts within free quota; throttling position updates (e.g., 3–5 Hz or turn/milestone sync) avoids runaway read/write billing.',
    bestForBn: 'পাজল কো-অপ, অ্যাডভেঞ্চার লিডারবোর্ড ও রুম-ভিত্তিক স্কোয়াড লবি',
    bestForEn: 'Co-op puzzle lobbies, room invites, and collaborative Creative World sharing',
  },
  {
    id: 'dedicated_ws',
    nameBn: 'ডেডিকেটেড WebSocket সার্ভার (উচ্চ-গতির রেসিংয়ের জন্য)',
    nameEn: 'Dedicated Authoritative WebSocket Server (High-Hz Action)',
    transportBn: 'Node.js / Cloud Run WebSocket (20–30 Hz state snapshot sync)',
    transportEn: 'Authoritative Node.js / Cloud Run WebSocket server with 20–30 Hz tick',
    securityBn:
      'সার্ভার-সাইড মুভমেন্ট ভ্যালিডেশন, JWT সেশন টোকেন, এবং পার-আইপি রেট লিমিটিং।',
    securityEn:
      'Server-authoritative anti-cheat bounds, signed short-lived session tokens, and per-socket rate limiting.',
    costBn:
      'কমপক্ষে ১টি সক্রিয় কন্টেইনার প্রয়োজন—অল্প ব্যবহারকারীর সময়েও হোস্টিং খরচ হয়, তাই যথেষ্ট খেলোয়াড় হলে চালু করা উচিত।',
    costEn:
      'Requires always-on or Cloud Run WebSocket instances; best activated once active concurrent players justify container cost.',
    bestForBn: 'লাইভ মাল্টিপ্লেয়ার হোভার-গ্লাইডার রেসিং',
    bestForEn: 'Real-time multi-device Hover-Glider Racing tournaments',
  },
];

export const MULTIPLAYER_SECURITY_CHECKLIST = [
  {
    bn: 'ফ্রন্টএন্ড কোডে কখনোই কোনো গোপন API Secret, Admin Token বা Firebase Service Account রাখা যাবে না।',
    en: 'Never store private admin tokens, signing secrets, or service-account credentials in client bundles.',
  },
  {
    bn: 'রুম কোড (যেমন QS-7429) তৈরি ও যাচাইয়ের ক্ষেত্রে সার্ভার-সাইড TTL ও সর্বোচ্চ খেলোয়াড় সীমা (৪ জন) প্রয়োগ করতে হবে।',
    en: 'Enforce room expiry TTL, max 4 players per room, and server-side input sanitization.',
  },
  {
    bn: 'বর্তমান ভার্সনে শুধুমাত্র লোকাল কো-অপ প্রিভিউ ও রুম কোড জেনারেশন চালু রয়েছে—সার্ভার সিঙ্ক যুক্ত না হওয়া পর্যন্ত অনলাইন মাল্টিপ্লেয়ার দাবি করা হয়নি।',
    en: 'Current build runs 100% locally (companion preview + room code staging); live cross-device networking awaits Phase 4 backend deployment.',
  },
];
