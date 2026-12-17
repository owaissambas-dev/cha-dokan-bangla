/* Learn More tab — owner: learn agent. Defines window.Learn. */
(()=>{
const W = window;
const esc = s => (W.App && W.App.esc) ? W.App.esc(String(s ?? '')) : String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const say = (bn, o) => { try { if (W.App && W.App.say) return W.App.say(bn, o || {}); } catch (e) {} return Promise.resolve(); };

/* ---------- small icons (own, in case Art is missing) ---------- */
const ICON = {
  speaker: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  slow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17h15a3 3 0 0 0 3-3v-1h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 17a6 6 0 0 1 12 0" fill="currentColor" opacity=".35"/><path d="M6 17a6 6 0 0 1 12 0" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="19.5" cy="11" r="1.2" fill="currentColor"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  lamp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M7 9a5 5 0 0 1 10 0v5a5 5 0 0 1-10 0z" fill="currentColor"/><path d="M9 20h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
};

function speak(bn, opts = {}) {
  const label = opts.label || (opts.slow ? 'Play slowly' : 'Play');
  if (W.App && typeof W.App.speakerBtn === 'function') {
    try { return W.App.speakerBtn(bn, opts); } catch (e) {}
  }
  return `<button type="button" class="lm-say${opts.slow ? ' lm-say-slow' : ''}" data-lm-say="${esc(bn)}"${opts.slow ? ' data-lm-slow="1"' : ''} aria-label="${esc(label)}" title="${esc(label)}">${opts.slow ? ICON.slow : ICON.speaker}</button>`;
}
/* curated romanization for the speaker button (shown when the device has no Bangla voice): first alternate, no blanks */
const roC = ro => String(ro || '').split(' / ')[0].replace(/\.\.\./g, '').trim();
const pair = (bn, ro) => `<span class="lm-sp">${speak(bn, {ro: roC(ro)})}${speak(bn, {slow: true, ro: roC(ro)})}</span>`;
/* text to speak: take the first alternate, drop "..." blanks and digit prefixes */
const clean = bn => String(bn || '').split(' / ')[0].replace(/\(.*?\)/g, '').replace(/\.\.\./g, '').replace(/^[০-৯\s]+/, '').trim();
/* v2: romanized first. Script is shown small only when the learner turns it on. */
const showScript = () => { try { return !!(W.App && typeof W.App.showScript === 'function' && W.App.showScript()); } catch (e) { return false; } };
/* three-layer line: romanization big, English under it, optional script */
const tri = (bn, ro, en, size) => `<div class="lm-tri${size ? ' lm-' + size : ''}"><div class="lm-ro1">${esc(ro)}</div>${en ? `<div class="lm-en">${esc(en)}</div>` : ''}${bn ? `<div class="lm-bn lm-opt">${esc(bn)}</div>` : ''}</div>`;
const mpi = p => `<div class="lm-mpi">${speak(clean(p[0]), {ro: roC(p[1])})}${tri(p[0], p[1], p[2], 'm')}</div>`;
/* in prose: "আসসালামু আলাইকুম (assalamu alaikum)" -> romanization only, unless script is on */
const prose = t => {
  t = String(t || '');
  if (showScript()) return esc(t);
  let o = esc(t);
  o = o.replace(/[\u0980-\u09FF][\u0980-\u09FF\s,?!।\-…\.]*?\s*\(([^)]*)\)/g, (m, inner) => {
    const i = inner.indexOf(', ');
    return i > 0 ? `<i class="lm-ri">${inner.slice(0, i)}</i> (${inner.slice(i + 2)})` : `<i class="lm-ri">${inner}</i>`;
  });
  o = o.replace(/\(([\u0980-\u09FF][^,)]*),\s*/g, '(');
  return o;
};

/* ---------- data ---------- */
const NUMS = `এক aek|দুই dui|তিন tin|চার char|পাঁচ pãch|ছয় chhoy|সাত shat|আট aT|নয় noy|দশ dosh|এগারো egaro|বারো baro|তেরো tero|চৌদ্দ chouddo|পনেরো ponero|ষোলো sholo|সতেরো shotero|আঠারো aTharo|উনিশ unish|বিশ bish|একুশ ekush|বাইশ baish|তেইশ teish|চব্বিশ chobbish|পঁচিশ põchish|ছাব্বিশ chhabbish|সাতাশ shatash|আটাশ aTash|ঊনত্রিশ unotrish|ত্রিশ trish|একত্রিশ ekotrish|বত্রিশ botrish|তেত্রিশ tetrish|চৌত্রিশ choutrish|পঁয়ত্রিশ põytrish|ছত্রিশ chhotrish|সাঁইত্রিশ shãitrish|আটত্রিশ aTtrish|ঊনচল্লিশ unochollish|চল্লিশ chollish|একচল্লিশ ekchollish|বিয়াল্লিশ biyallish|তেতাল্লিশ tetallish|চুয়াল্লিশ chuyallish|পঁয়তাল্লিশ põytallish|ছেচল্লিশ chhechollish|সাতচল্লিশ shatchollish|আটচল্লিশ aTchollish|ঊনপঞ্চাশ unoponchash|পঞ্চাশ ponchash|একান্ন ekanno|বাহান্ন bahanno|তিপ্পান্ন tippanno|চুয়ান্ন chuyanno|পঞ্চান্ন ponchanno|ছাপ্পান্ন chhappanno|সাতান্ন shatanno|আটান্ন aTanno|ঊনষাট unoshaT|ষাট shaT|একষট্টি ekshoTTi|বাষট্টি bashoTTi|তেষট্টি teshoTTi|চৌষট্টি choushoTTi|পঁয়ষট্টি põyshoTTi|ছেষট্টি chheshoTTi|সাতষট্টি shatshoTTi|আটষট্টি aTshoTTi|ঊনসত্তর unoshottor|সত্তর shottor|একাত্তর ekattor|বাহাত্তর bahattor|তিয়াত্তর tiyattor|চুয়াত্তর chuyattor|পঁচাত্তর põchattor|ছিয়াত্তর chhiyattor|সাতাত্তর shatattor|আটাত্তর aTattor|ঊনআশি unoashi|আশি ashi|একাশি ekashi|বিরাশি birashi|তিরাশি tirashi|চুরাশি churashi|পঁচাশি põchashi|ছিয়াশি chhiyashi|সাতাশি shatashi|অষ্টাশি oshTashi|ঊননব্বই unonobboi|নব্বই nobboi|একানব্বই ekanobboi|বিরানব্বই biranobboi|তিরানব্বই tiranobboi|চুরানব্বই churanobboi|পঁচানব্বই põchanobboi|ছিয়ানব্বই chhiyanobboi|সাতানব্বই shatanobboi|আটানব্বই aTanobboi|নিরানব্বই niranobboi|একশো aeksho`
  .split('|').map((s, i) => { const [bn, ro] = s.split(' '); return {n: i + 1, bn, ro}; });
const digits = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);

const SCRIPT = [
  {id: 'vowels', title: 'Vowels and their signs', note: 'A vowel at the start of a word is written in full. After a consonant it shrinks to a sign around the letter: ক + া = কা (ka). অ has no sign: every consonant already carries the "o" sound.', when: 'Days 1 to 3 (অ আ ই উ এ ও), the rest in week 2',
    letters: [
      ['অ', 'o', '', 'অনেক', 'onek', 'a lot'], ['আ', 'a', 'া', 'আম', 'am', 'mango'], ['ই', 'i', 'ি', 'ইলিশ', 'ilish', 'hilsa fish'],
      ['ঈ', 'i', 'ী', 'ঈদ', 'id', 'Eid'], ['উ', 'u', 'ু', 'উট', 'uT', 'camel'], ['ঊ', 'u', 'ূ', 'ঊষা', 'usha', 'dawn'],
      ['ঋ', 'ri', 'ৃ', 'ঋতু', 'ritu', 'season'], ['এ', 'e', 'ে', 'এখন', 'ekhon', 'now'], ['ঐ', 'oi', 'ৈ', 'ঐ', 'oi', 'that (over there)'],
      ['ও', 'o', 'ো', 'ওষুধ', 'oshudh', 'medicine'], ['ঔ', 'ou', 'ৌ', 'ঔষধ', 'oushodh', 'medicine (formal)']]},
  {id: 'pairs', title: 'Consonants in breath pairs', note: 'Each pair is the same sound, plain and then with a puff of air. Hold a hand in front of your mouth: the second letter should give a clear puff.', when: 'Days 4 to 7',
    letters: [
      ['ক', 'k', '', 'কলা', 'kola', 'banana'], ['খ', 'kh', '', 'খাবার', 'khabar', 'food'],
      ['গ', 'g', '', 'গরম', 'gorom', 'hot'], ['ঘ', 'gh', '', 'ঘর', 'ghor', 'room'],
      ['চ', 'ch', '', 'চা', 'cha', 'tea'], ['ছ', 'chh', '', 'ছেলে', 'chhele', 'boy'],
      ['জ', 'j', '', 'জানি', 'jani', 'I know'], ['ঝ', 'jh', '', 'ঝাল', 'jhal', 'spicy'],
      ['ত', 't', '', 'তুমি', 'tumi', 'you'], ['থ', 'th', '', 'থাকি', 'thaki', 'I live'],
      ['দ', 'd', '', 'দুই', 'dui', 'two'], ['ধ', 'dh', '', 'ধন্যবাদ', 'dhonnobad', 'thank you'],
      ['প', 'p', '', 'পানি', 'pani', 'water'], ['ফ', 'ph', '', 'ফল', 'phol', 'fruit'],
      ['ব', 'b', '', 'বাড়ি', 'baRi', 'home'], ['ভ', 'bh', '', 'ভাই', 'bhai', 'brother']]},
  {id: 'retro', title: 'The curled-back (retroflex) set', note: 'Curl the tongue tip back behind the gum ridge. Written with capitals in this app: T, Th, D, Dh, R.', when: 'Week 2',
    letters: [
      ['ট', 'T', '', 'টাকা', 'Taka', 'money, taka'], ['ঠ', 'Th', '', 'ঠিক', 'Thik', 'right, OK'],
      ['ড', 'D', '', 'ডাল', 'Dal', 'lentils'], ['ঢ', 'Dh', '', 'ঢাকা', 'Dhaka', 'Dhaka'],
      ['ণ', 'n', '', 'কারণ', 'karon', 'because'], ['ড়', 'R', '', 'বড়', 'boRo', 'big'], ['ঢ়', 'Rh', '', 'আষাঢ়', 'ashaRh', 'a monsoon month']]},
  {id: 'others', title: 'Everything else', note: 'শ ষ স usually all sound like "sh". য় is a soft y that glides between vowels.', when: 'Days 1 to 3 (ক ম ন র ল ব), the rest in week 2',
    letters: [
      ['ম', 'm', '', 'মা', 'ma', 'mother'], ['ন', 'n', '', 'নাম', 'nam', 'name'], ['র', 'r', '', 'রাত', 'rat', 'night'],
      ['ল', 'l', '', 'লবণ', 'lobon', 'salt'], ['শ', 'sh', '', 'শুধু', 'shudhu', 'only'], ['ষ', 'sh', '', 'ষাট', 'shaT', 'sixty'],
      ['স', 'sh', '', 'সকাল', 'shokal', 'morning'], ['হ', 'h', '', 'হাত', 'hat', 'hand'], ['য', 'j', '', 'যদি', 'jodi', 'if'],
      ['য়', 'y', '', 'কোথায়', 'kothay', 'where'], ['ঙ', 'ng', '', 'রঙ', 'rong', 'colour'], ['ঞ', 'n', '', 'মিঞা', 'mia', 'mister (old style)'],
      ['ং', 'ng', '', 'বাংলা', 'Bangla', 'Bangla'], ['ঃ', '(doubles the next sound)', '', 'দুঃখিত', 'dukkhito', 'sorry'],
      ['ঁ', '(nasal vowel)', '', 'চাঁদ', 'chãd', 'moon'], ['ৎ', 't', '', 'হঠাৎ', 'hoThat', 'suddenly']]},
  {id: 'conj', title: 'Joined letters (conjuncts)', note: 'Two consonants with no vowel between them fuse into one shape. Learn them as they turn up in your words.', when: 'Week 3',
    letters: [
      ['ন্ত', 'nt', '', 'কিন্তু', 'kintu', 'but'], ['স্ত', 'st', '', 'রাস্তা', 'rasta', 'road'], ['ক্ত', 'kt', '', 'রক্ত', 'rokto', 'blood'],
      ['ন্দ', 'nd', '', 'পছন্দ', 'pochhondo', 'liking'], ['ম্প', 'mp', '', 'সম্পর্ক', 'shomporko', 'relationship'],
      ['চ্ছ', 'chchh', '', 'আচ্ছা', 'achchha', 'OK, I see'], ['ন্ন', 'nn', '', 'রান্না', 'ranna', 'cooking'], ['ল্ল', 'll', '', 'চল্লিশ', 'chollish', 'forty'],
      ['ব্য', 'bya (ya-phola)', '', 'ব্যস্ত', 'byasto', 'busy'], ['প্র', 'pr (ro-phola)', '', 'প্রতিদিন', 'protidin', 'every day'],
      ['র্য', 'rj (ref on top)', '', 'সূর্য', 'shurjo', 'sun'], ['ক্ষ', 'kkh', '', 'শিক্ষক', 'shikkhok', 'teacher'], ['জ্ঞ', 'gg', '', 'জ্ঞান', 'gan', 'knowledge']]}
];

const ROMAN = [
  ['Inherent vowel, like the o in "law"', 'অ', 'o', 'kotha (word), mon (mind)'],
  ['Open a, like "father"', 'আ া', 'a', 'ami (I), bhalo (good)'],
  ['e as in "cat"', 'অ্যা, এ in some words', 'ae', 'aek (one)'],
  ['Puff of air (aspirated)', 'খ ঘ ছ ঝ থ ধ ফ ভ', 'kh gh chh jh th dh ph bh', 'bhai (brother), never "vai"'],
  ['Tongue curled back (retroflex)', 'ট ঠ ড ঢ ড়', 'T Th D Dh R', 'Taka (money), boRo (big)'],
  ['Tongue on the teeth (dental)', 'ত থ দ ধ', 't th d dh', 'tumi (you), din (day)'],
  ['One sh sound', 'শ ষ স', 'sh', 'shob (all), Bangladesh'],
  ['Nasal vowel', 'ঁ', 'tilde: ã õ', 'pãch (five), hã (yes)'],
  ['ng', 'ং ঙ', 'ng', 'Bangla']
];

const SOUNDS = [
  {t: 'Breath or no breath', how: 'Aspirated letters come with a clear puff of air; plain ones have none, like the p in "spin". Getting it wrong changes the word.',
    pairs: [['কাল', 'kal', 'tomorrow'], ['খাল', 'khal', 'canal'], ['বাড়ি', 'baRi', 'house'], ['ভারী', 'bhari', 'heavy']]},
  {t: 'Teeth t/d or curled T/D', how: 'Dental t and d: tongue tip touches the back of the upper teeth, softer than English. Retroflex T and D: tongue tip further back, behind the gum ridge.',
    pairs: [['পাতা', 'pata', 'leaf'], ['পাটা', 'paTa', 'grinding stone'], ['দাম', 'dam', 'price'], ['ডাল', 'Dal', 'lentils']]},
  {t: 'The hidden "o"', how: 'Every consonant carries a rounded "o" (as in "law"), never "a". At the end of a word it is usually silent: "nam" (name), not "namo".',
    pairs: [['কথা', 'kotha', 'word, talk'], ['মন', 'mon', 'mind'], ['নাম', 'nam', 'name'], ['বলো', 'bolo', 'say! (familiar)']]},
  {t: 'Nasal vowels', how: 'Let air out through the nose while you say the vowel. There is no n sound after it.',
    pairs: [['কাদা', 'kada', 'mud'], ['কাঁদা', 'kãda', 'to cry'], ['পাঁচ', 'pãch', 'five'], ['চাঁদ', 'chãd', 'moon']]},
  {t: 'bh is not v', how: 'bh is b plus a puff of breath. Bangladeshis often type "valo" in chat, but say bhalo.',
    pairs: [['ভালো', 'bhalo', 'good'], ['ভাই', 'bhai', 'brother']]},
  {t: 'Stress and questions', how: 'Stress the first syllable and keep the rest flat. Yes/no questions rise at the end, and ki can mark them.',
    pairs: [['আপনি কি চা খাবেন?', 'apni ki cha khaben?', 'Will you have tea?'], ['কেমন আছেন?', 'kemon achhen?', 'How are you?']]}
];

const BDK = [
  ['Hello', 'আসসালামু আলাইকুম', 'assalamu alaikum (also adab)', 'নমস্কার', 'nomoshkar'],
  ['Goodbye', 'আল্লাহ হাফেজ', 'Allah hafez / Khoda hafez', 'আসি', 'ashi (both sides say it)'],
  ['Water', 'পানি', 'pani', 'জল', 'jol'],
  ['Salt', 'লবণ', 'lobon', 'নুন', 'nun'],
  ['Chili', 'মরিচ', 'morich', 'লঙ্কা', 'lonka'],
  ['Bath', 'গোসল', 'gosol', 'চান', 'chan / snan'],
  ['Invitation', 'দাওয়াত', 'dawat', 'নেমন্তন্ন', 'nemontonno'],
  ['Mother\'s sister', 'খালা', 'khala', 'মাসি', 'mashi'],
  ['Father\'s sister', 'ফুফু', 'phuphu', 'পিসি', 'pishi'],
  ['Older brother', 'ভাইয়া', 'bhaiya', 'দাদা', 'dada'],
  ['Older sister', 'আপু', 'apu', 'দিদি', 'didi'],
  ['Mum / Dad', 'আম্মু / আব্বু', 'ammu / abbu', 'মা / বাবা', 'ma / baba (both sides)'],
  ['Paternal grandfather', 'দাদা', 'dada', 'দাদু', 'dadu / thakurda'],
  ['Breakfast, snack', 'নাস্তা', 'nashta', 'জলখাবার', 'jolkhabar'],
  ['Yes (polite)', 'জি', 'ji', 'হ্যাঁ', 'hã']
];

const YOU = [
  {lvl: 'Polite', bn: 'আপনি', ro: 'apni', ex: 'আপনি করেন', exr: 'apni koren', use: 'Strangers, elders, shopkeepers, anyone older. Learn it first and use it by default.', tag: 'Start here'},
  {lvl: 'Familiar', bn: 'তুমি', ro: 'tumi', ex: 'তুমি করো', exr: 'tumi koro', use: 'Friends, people your age, younger family. Comes in week 2.', tag: 'Week 2'},
  {lvl: 'Intimate', bn: 'তুই', ro: 'tui', ex: 'তুই করিস', exr: 'tui korish', use: 'Close friends, children, siblings. Recognize it, but don\'t use it: it is rude to strangers.', tag: 'Recognize only'}
];

const CULTURE = [
  {t: 'Greet by community', b: 'Most people in Bangladesh are Muslim and greet with *assalamu alaikum*; the reply is *walaikum assalam*. *adab* is a neutral hello, and *nomoshkar* is the Hindu greeting, common in Kolkata. Say goodbye with *Allah hafez* or simply *ashi* ("I\'ll come again").', say: 'আসসালামু আলাইকুম', sayRo: 'assalamu alaikum'},
  {t: 'Call people brother and sister', b: 'Use family words, not names. In Bangladesh call a man your age or a bit older *bhai* or *bhaiya*, and a woman *apa* or *apu*. An older woman is *khala* (auntie), and a rickshaw driver or tea seller is often *mama* (uncle). In Kolkata you\'ll hear *dada* and *didi* instead.', say: 'ভাইয়া', sayRo: 'bhaiya'},
  {t: '"Have you eaten?" means "I care"', b: '*kheyechhen?* is asked by friends, landlords and new acquaintances almost as a hello. Answer *hã, kheyechhi* (yes, I have) and ask back: *apni?*', say: 'খেয়েছেন?', sayRo: 'kheyechhen?'},
  {t: 'Politeness lives in the verb', b: 'Bangla rarely uses "please", and *dhonnobad* (thank you) is said less than in English. Politeness comes from *apni*, the softener *ekTu* (a little) and polite verb forms: *ekTu pani deben?* (could I have a little water?), *abar bolben?* (would you say it again?).', say: 'একটু পানি দেবেন?', sayRo: 'ekTu pani deben?'},
  {t: 'Family comes up fast', b: 'On a first meeting people often ask who is in your family, whether you are married and whether you have children. It is friendly interest, not prying. Have *amar aek bhai ar aek bon achhe* (I have a brother and a sister) ready.', say: 'আপনার বাড়িতে কে কে আছে?', sayRo: 'apnar baRite ke ke achhe?'},
  {t: 'Tea is "eaten"', b: 'Bangla uses *khawa* for eating and drinking: *cha khaben?* is "will you have tea?". A tea stall (*chayer dokan*) is where neighbours meet, talk politics and pass the time.', say: 'চা খাবেন?', sayRo: 'cha khaben?'},
  {t: 'dada can surprise you', b: '*dada* means older brother in Kolkata but paternal grandfather in Bangladesh. With Bangladeshis, say *bhaiya* for an older brother.', say: 'দাদা', sayRo: 'dada'},
  {t: 'Saturday starts the week', b: 'In Bangladesh the weekend is Friday (*shukrobar*) and Saturday (*shonibar*), and the work week starts on Sunday for many offices. Friday midday is prayer time.', say: 'শুক্রবার', sayRo: 'shukrobar'}
];

const LEVELS = [
  {lv: 0, days: [1, 3], name: 'Level 1 · Opening the stall', goal: 'Greet, say your name, say you don\'t understand, count to 5.', grammar: 'No "is" in the present (ami bhalo); ki for yes/no questions; apni only.', script: 'Vowels অ আ ই উ এ ও and their signs, plus ক ম ন র ল ব.', boss: 'Greet a tea-stall owner, give your name, say goodbye.'},
  {lv: 1, days: [4, 7], name: 'Level 2 · Regulars arrive', goal: 'Introduce yourself, your family and what you like.', grammar: 'Present of 10 verbs (kori, koren); possessive -r/-er; achhe / nei; amar bhalo lage.', script: 'Consonants in breath pairs: ক খ, গ ঘ, চ ছ …', boss: 'Day 7: a 1-minute self-introduction at the welcome party.'},
  {lv: 2, days: [8, 14], name: 'Level 3 · Busy market week', goal: 'Order food, buy things, prices and numbers to 100, talk with friends.', grammar: 'tumi forms; na after the verb; object -ke; counter -Ta; deben? / din; chai, lagbe, parbo.', script: 'Retroflex set ট ঠ ড ঢ ণ, plus স শ ষ হ য় ড় ং ঁ.', boss: 'Day 14: rush hour. Order a meal for two, ask the price, bargain, pay.'},
  {lv: 3, days: [15, 21], name: 'Level 4 · People bring their stories', goal: 'Ask directions, take a rickshaw, tell the time, say what you did.', grammar: '-e/-te, theke, kachhe, pashe; korchhi; korechhi; korlam; imperatives.', script: 'Common conjuncts; read menus and signs.', boss: 'Day 21: guide a lost tourist. Rickshaw fare, directions, what time you\'ll be back.'},
  {lv: 4, days: [22, 30], name: 'Level 5 · Festival preparations', goal: 'Hold a 5-minute chat about your day, plans and opinions.', grammar: 'Future (korbo, korben); kheye ashchi; jodi … tahole; karon, tai; recognize tui.', script: 'Everything script-first.', boss: 'Day 30: 5 minutes of free conversation at the festival, no hints.'}
];

const CATS = {pron: 'Pronouns', q: 'Questions', small: 'Small words', verb: 'Verbs', phrase: 'Phrases', num: 'Numbers', time: 'Time and days', people: 'People and family', food: 'Food and drink', place: 'Places', stall: 'Tea Stall'};
const SECTIONS = [
  ['lessons', 'Lessons'], ['roman', 'Reading romanization'], ['grammar', 'Grammar cheat sheet'], ['phrases', 'Phrasebook'], ['sounds', 'Sounds'],
  ['verbs', 'Verbs'], ['numbers', 'Numbers'], ['you', 'apni · tumi · tui'], ['bdk', 'Bangladesh vs Kolkata'], ['culture', 'Culture'],
  ['path', '30-day path'], ['mine', 'My words'], ['script', 'Bangla script (after day 30)'], ['settings', 'Settings']
];

/* ---------- helpers ---------- */
function allItems() {
  let list = [];
  try { if (W.App && W.App.items) list = W.App.items() || []; } catch (e) {}
  if (!list.length) {
    list = (W.WORDS || []).slice();
    (W.EPISODES || []).forEach(ep => (ep.items || []).forEach(it => list.push(Object.assign({lv: ep.level, cat: 'stall', day: ep.day}, it))));
  }
  const rank = {stall: 0, phrase: 1};
  return list.map((it, i) => Object.assign({}, it, {cat: it.cat || (it.id && /^d\d+_/.test(it.id) ? 'stall' : 'phrase'), _i: i}))
    .sort((a, b) => ((rank[a.cat] ?? 2) - (rank[b.cat] ?? 2)) || ((a.lv ?? 9) - (b.lv ?? 9)) || (a._i - b._i));
}
function progress() { try { return (W.App && W.App.progress && W.App.progress()) || null; } catch (e) { return null; } }
function itemById(id) { try { if (W.App && W.App.item) return W.App.item(id); } catch (e) {} return allItems().find(x => x.id === id); }
function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
function sceneSvg(item) {
  try { if (W.Art && W.Art.scene) return W.Art.scene(W.Art.sceneFor ? W.Art.sceneFor(item) : (item.scene || 'talk')); } catch (e) {}
  return '';
}
const lvChip = lv => (lv === undefined || lv === null) ? '' : `<span class="lm-lv lm-lv${+lv}">Level ${+lv + 1}</span>`;
function todayStr() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

/* ---------- CSS ---------- */
const CSS = `
/* run 5b recolour: palette tokens from styles.css (STYLE-GUIDE.md §6). Local aliases only add fallbacks;
   accent TEXT uses the *-ink tokens, filled accents use the fill token + its on-* text token. */
.lm{--lm-bn:"Hind Siliguri","Noto Sans Bengali",system-ui,sans-serif;font-family:"Hind Siliguri",system-ui,sans-serif;color:var(--ink);padding-bottom:40px;
  --lm-c2:var(--card2,var(--tea));
  --lm-gi:var(--green-ink,var(--green));--lm-oi:var(--gold-ink,var(--ink));--lm-pi:var(--pink-ink,var(--pink));
  --lm-oki:var(--ok-ink,var(--ok));--lm-bdi:var(--bad-ink,var(--bad));
  --lm-ong:var(--on-green,#fff);--lm-ono:var(--on-gold,#2B2421);--lm-onok:var(--on-ok,#fff);
  --lm-gsoft:color-mix(in srgb,var(--green) 12%,var(--card));--lm-gline:color-mix(in srgb,var(--green) 40%,var(--line));
  --lm-osoft:color-mix(in srgb,var(--gold) 20%,var(--card));--lm-oksoft:color-mix(in srgb,var(--ok) 14%,var(--card));
  --lm-bdsoft:color-mix(in srgb,var(--bad) 13%,var(--card));
  --lm-ong2:color-mix(in srgb,var(--lm-ong) 86%,var(--green));
  --lm-fl:var(--field-line,var(--muted));
  /* status text on tinted surfaces: pull the ink token toward --ink so it clears 4.5:1 in both modes */
  --lm-okt:color-mix(in srgb,var(--lm-oki) 78%,var(--ink));--lm-bdt:color-mix(in srgb,var(--lm-bdi) 80%,var(--ink));--lm-ot:color-mix(in srgb,var(--lm-oi) 85%,var(--ink));--lm-focus:var(--focus,var(--gold))}
.lm *{box-sizing:border-box;min-width:0}
.lm h2,.lm h3{font-family:"Baloo Da 2","Hind Siliguri",system-ui,sans-serif;line-height:1.08;margin:0}
.lm-nav{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line);margin:0 calc(-1 * max(14px,env(safe-area-inset-left))) 18px;padding:10px max(14px,env(safe-area-inset-left))}
.lm-pills{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:2px}
.lm-pills::-webkit-scrollbar{display:none}
@media(min-width:1000px){.lm-pills{flex-wrap:wrap;overflow:visible}}
.lm-pill{flex:none;scroll-snap-align:start;min-height:44px;padding:8px 16px;border-radius:999px;border:1.5px solid var(--lm-fl);background:var(--card);color:var(--ink);font:600 15px/1 "Hind Siliguri",system-ui,sans-serif;cursor:pointer;white-space:nowrap}
.lm-pill:hover{border-color:var(--lm-gi)}
.lm-pill[aria-selected=true]{background:var(--green);border-color:var(--green);color:var(--lm-ong)}
.lm-pill:focus-visible,.lm button:focus-visible,.lm input:focus-visible,.lm select:focus-visible,.lm [tabindex]:focus-visible,.lm summary:focus-visible{outline:3px solid var(--lm-focus);outline-offset:2px}
.lm-head{margin:4px 0 18px}
.lm-head h2{font-size:clamp(30px,6vw,44px);color:var(--lm-gi)}
.lm-head p{margin:6px 0 0;color:var(--muted);max-width:62ch;font-size:16px}
.lm-say{display:inline-grid;place-items:center;width:44px;height:44px;border-radius:50%;border:0;background:var(--green);color:var(--lm-ong);cursor:pointer;flex:none;padding:0}
.lm-say svg{width:22px;height:22px}
.lm-say-slow{background:var(--lm-c2);color:var(--ink);border:1.5px solid var(--lm-fl)}
.lm-sp{display:inline-flex;gap:6px;flex:none;align-items:center}
.lm-bn{font-family:var(--lm-bn);font-weight:600;line-height:1.25}
.lm-ro{font-style:italic;color:var(--lm-gi)}
.lm-en{color:var(--muted)}
.lm-lab{font-size:13px;font-weight:700}
/* level chip: one neutral style (no rainbow); the number carries the meaning */
.lm-lv{display:inline-block;font:700 12px/1 "Hind Siliguri",sans-serif;padding:4px 7px;border-radius:6px;background:var(--lm-c2);color:var(--ink);border:1px solid var(--line);vertical-align:middle}
.lm-card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius,18px)}
.lm-search{display:flex;align-items:center;gap:10px;padding:0 14px;min-height:52px;border-radius:999px;border:1.5px solid var(--lm-fl);background:var(--card)}
.lm-search:focus-within{outline:3px solid var(--lm-focus);outline-offset:2px}
.lm-search svg{width:22px;height:22px;color:var(--muted);flex:none}
.lm-search input{flex:1;border:0;background:transparent;color:inherit;font:16px "Hind Siliguri",sans-serif;min-height:48px;outline:none}
.lm-search input::placeholder{color:var(--muted);opacity:1}
.lm .lm-search input:focus-visible{outline:none}
.lm-chips{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 6px}
@media(max-width:700px){.lm-chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-inline:-14px;padding:2px 14px}.lm-chips::-webkit-scrollbar{display:none}.lm-chip{flex:none}}
.lm .lm-chip{min-height:44px;min-width:44px;padding:6px 12px;border-radius:999px;border:1.5px solid var(--lm-fl);background:var(--card);color:var(--ink);font:500 14px "Hind Siliguri",sans-serif;cursor:pointer}
.lm .lm-chip[aria-pressed=true]{background:var(--green);border-color:var(--green);color:var(--lm-ong);font-weight:600}
.lm-count{font-size:14px;color:var(--muted);margin:10px 0}
.lm-list{display:grid;gap:10px}
.lm-row{padding:12px 12px 12px 16px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;align-items:center;cursor:pointer}
.lm-row:hover{border-color:var(--lm-gline)}
.lm-row.open{border-color:var(--lm-gline);box-shadow:inset 3px 0 0 var(--green)}
.lm-row .lm-bn{font-size:24px}
.lm-row .lm-meta{font-size:15px;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center}
.lm-row .lm-sp{grid-row:1/3;grid-column:2}
.lm-detail{grid-column:1/-1;display:none;gap:12px;padding-top:10px;border-top:1px dashed var(--line);margin-top:8px;cursor:default}
.lm-row.open .lm-detail{display:grid;grid-template-columns:minmax(0,1fr);align-items:center}
.lm-row.open .lm-detail.has-pic{grid-template-columns:minmax(0,200px) minmax(0,1fr)}
@media(max-width:520px){.lm-row.open .lm-detail{grid-template-columns:minmax(0,1fr)}}
.lm-detail .lm-pic{background:var(--tea);border-radius:14px;overflow:hidden;aspect-ratio:200/140;border:1px solid var(--line)}
.lm-detail .lm-pic svg{display:block;width:100%;height:100%}
.lm-detail .lm-ex{font-size:15px}
.lm-detail .lm-ex .lm-bn{font-size:20px}
.lm-xgrid{display:grid;gap:10px}
.lm-more{margin:14px auto 0;display:block;min-height:44px;padding:8px 22px;border-radius:999px;border:2px solid var(--lm-gi);background:transparent;color:var(--lm-gi);font:600 15px "Hind Siliguri",sans-serif;cursor:pointer}
.lm-more:hover{background:var(--lm-gsoft)}
.lm-group{margin:26px 0 8px}
.lm-group h3{font-size:24px}
.lm-group .lm-note{margin:4px 0 12px;color:var(--muted);max-width:66ch}
.lm-when{display:inline-block;font-size:13px;font-weight:600;color:var(--lm-gi);background:var(--lm-gsoft);border:1px solid var(--lm-gline);border-radius:6px;padding:2px 8px;margin-left:6px;vertical-align:middle;font-family:"Hind Siliguri",sans-serif;line-height:1.4}
.lm-letters{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:10px}
.lm-letter{min-height:112px;padding:10px 6px;display:grid;place-items:center;gap:0;text-align:center;cursor:pointer;color:inherit;font:inherit;background:var(--card);border:1px solid var(--line);border-radius:16px;position:relative}
.lm-letter:hover{border-color:var(--lm-gline)}
.lm-letter .lm-big{font-family:var(--lm-bn);font-size:44px;line-height:1;font-weight:600;color:var(--lm-gi)}
.lm .lm-letter .lm-sign{position:absolute;top:6px;right:8px;font-family:var(--lm-bn);font-size:18px;color:var(--muted)}
.lm-letter .lm-r{font-size:14px;color:var(--muted)}
.lm-letter.on{outline:3px solid var(--gold);outline-offset:1px;background:var(--lm-osoft)}
.lm-letter.on .lm-r{color:var(--ink)}
.lm-pairs .lm-letters{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.lm-pairs .lm-letter{min-height:96px}
.lm-pairbox{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:6px;border-radius:18px;background:var(--lm-c2)}
.lm-pairbox .lm-letter{min-height:104px}
/* sticky letter panel: the one filled green surface on the script page */
.lm-ex-panel{position:sticky;bottom:12px;margin-top:14px;padding:12px 14px;display:flex;align-items:center;gap:12px;background:var(--green);color:var(--lm-ong);border-radius:18px;box-shadow:0 8px 24px rgba(43,36,33,.22)}
.lm-ex-panel[hidden]{display:none}
.lm-ex-panel .lm-bn{font-size:30px}
.lm-ex-panel .lm-xbig{font-size:40px;color:var(--lm-ong)}
.lm-ex-panel .lm-ro,.lm-ex-panel .lm-en{color:var(--lm-ong2)}
.lm-ex-panel .lm-say{background:var(--lm-ong);color:var(--green)}
.lm-ex-panel .lm-say-slow{background:transparent;color:var(--lm-ong);border-color:var(--lm-ong)}
.lm-ex-panel .lm-txt{flex:1}
.lm .lm-ex-panel .a-say{color:var(--lm-ong);border-color:var(--lm-ong)}
.lm .lm-ex-panel .a-say:hover{background:color-mix(in srgb,var(--lm-ong) 16%,transparent)}
.lm-ex-panel :focus-visible{outline-color:var(--lm-ong)!important}
.lm-table{width:100%;border-collapse:collapse;font-size:15px}
.lm-table th{text-align:left;font-weight:700;padding:10px 8px;border-bottom:2px solid var(--lm-gline);font-size:14px;color:var(--muted)}
.lm-table td{padding:10px 8px;border-bottom:1px solid var(--line);vertical-align:middle}
.lm-table td .lm-bn{font-size:20px}
.lm-cell{display:flex;align-items:center;gap:8px;justify-content:space-between}
/* Kolkata column: recognise, don't use; muted text instead of a faded opacity */
.lm-kol .lm-ro1{color:var(--muted)}
.lm-sounds{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:14px}
.lm-sound{padding:16px}
.lm .lm-sound h3{font-size:22px;color:var(--ink)}
.lm-sound p{margin:6px 0 12px;font-size:15px}
.lm-mp{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.lm-mpi{display:flex;align-items:center;gap:8px;padding:8px;border-radius:12px;background:var(--lm-c2);color:var(--ink)}
.lm .a-say{width:44px;height:44px;color:var(--lm-gi);border-color:var(--lm-gi)}
.lm .a-say.playing{background:var(--gold);color:var(--lm-ono);border-color:var(--gold)}
.lm-mpi .lm-bn{font-size:22px}
.lm-mpi .lm-en{font-size:13px}
.lm-mpi .lm-say{width:44px;height:44px}
.lm-verbs .lm-search{margin-bottom:12px}
.lm-vtable td:first-child .lm-bn{font-size:22px}
.lm-vf{font-style:italic;white-space:nowrap}
.lm-vf b{font-style:normal;font-family:var(--lm-bn);font-weight:500;display:block;font-size:13px;color:var(--muted)}
.lm-numgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}
.lm-num{min-height:88px;display:grid;place-items:center;text-align:center;padding:8px 4px;cursor:pointer;background:var(--card);border:1px solid var(--line);border-radius:14px;color:inherit;font:inherit}
.lm-num:hover{border-color:var(--lm-gline)}
.lm-num .lm-d{font-size:13px;color:var(--muted)}
.lm-num .lm-bn{font-size:21px}
.lm-num .lm-ro{font-size:13px}
.lm-num.tens{background:var(--lm-c2);border-color:var(--line)}
.lm-num.on{outline:3px solid var(--gold);outline-offset:1px;background:var(--lm-osoft)}
/* tinted green panels (price builder, lamps, rules, lesson progress): ink text, green structure */
.lm-price,.lm-lamps,.lm-rules,.lm-lprog{background:var(--lm-gsoft);border:1.5px solid var(--lm-gline);color:var(--ink)}
.lm-price{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:18px;align-items:center;padding:18px;margin-bottom:22px}
@media(max-width:620px){.lm-price{grid-template-columns:minmax(0,1fr)}}
.lm-price h3{font-size:26px;color:var(--lm-gi)}
.lm-price p{margin:4px 0 12px;color:var(--muted);font-size:15px}
.lm-price input[type=range]{width:100%;accent-color:var(--green);height:44px}
.lm-steps{display:flex;gap:8px;flex-wrap:wrap}
.lm-steps button{min-width:44px;min-height:44px;border-radius:12px;border:1.5px solid var(--lm-fl);background:var(--card);color:var(--ink);font:700 16px "Hind Siliguri",sans-serif;cursor:pointer;padding:0 12px}
.lm-steps button:hover{border-color:var(--lm-gi)}
.lm-tag{background:var(--card);color:var(--ink);border:1.5px solid var(--line);border-radius:16px;padding:14px 16px 14px 22px;position:relative;display:flex;gap:12px;align-items:center;box-shadow:0 2px 0 var(--line)}
.lm-tag::before{content:"";position:absolute;left:-9px;top:50%;width:18px;height:18px;margin-top:-9px;border-radius:50%;background:var(--lm-gsoft);border:3px solid var(--green)}
.lm-tag .lm-bn{font-size:30px}
.lm-tag .lm-txt{flex:1}
.lm-tag .lm-ro1{color:var(--lm-gi);font-size:28px}
.lm-you{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:14px}
.lm-yc{padding:18px;display:grid;gap:6px;align-content:start}
.lm-yc .lm-bn{font-size:44px;line-height:1}
.lm-yc h3{font-size:20px}
.lm-yc .lm-t{justify-self:start;font-size:13px;font-weight:700;padding:3px 10px;border-radius:999px;background:var(--lm-c2);color:var(--ink);border:1px solid var(--line)}
/* apni = the safe default: highlighted with a green edge, tag filled green */
.lm-yc:first-child{background:var(--lm-gsoft);border:2px solid var(--green)}
.lm-yc:first-child .lm-t{background:var(--green);border-color:var(--green);color:var(--lm-ong)}
.lm-yc:first-child .lm-ro1{color:var(--lm-gi)}
.lm-yrow{display:flex;align-items:center;gap:10px;justify-content:space-between}
.lm-cult{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:14px}
.lm-cc{padding:18px;border-top:4px solid var(--lm-gline)}
.lm-cc h3{font-size:21px;margin-bottom:6px;display:flex;justify-content:space-between;gap:10px;align-items:center}
.lm-cc p{margin:0;font-size:15.5px}
.lm-path{position:relative;padding-left:28px}
.lm-path::before{content:"";position:absolute;left:10px;top:8px;bottom:8px;width:4px;border-radius:4px;background:var(--lm-gline)}
.lm-lvl{position:relative;margin-bottom:22px;padding:16px}
.lm-lvl::before{content:"";position:absolute;left:-26px;top:20px;width:20px;height:20px;border-radius:50%;background:var(--card);border:4px solid var(--green)}
.lm-lvl.now{border:1.5px solid var(--lm-gline)}
.lm-lvl.now::before{background:var(--gold);border-color:var(--green)}
.lm-lvl h3{font-size:24px}
.lm-lvl dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 12px;margin:10px 0 12px;font-size:15px}
.lm-lvl dt{font-weight:700;color:var(--muted)}
.lm-lvl dd{margin:0}
.lm-days{display:grid;gap:6px}
.lm-day{display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 10px;border-radius:12px;background:var(--lm-c2);color:var(--ink);font-size:15px;border:1.5px solid transparent}
.lm-day .lm-dn{font:700 15px "Baloo Da 2",sans-serif}
.lm .lm-day .lm-dt{color:var(--muted);font-size:13px}
.lm-day .lm-st{font-size:12px;font-weight:700;color:var(--muted)}
.lm-day.boss{background:var(--card);border:1.5px dashed var(--lm-gline)}
.lm-day.boss .lm-st{color:var(--lm-gi)}
.lm-day.done .lm-st{color:var(--lm-okt)}
.lm-day.done .lm-dn{color:var(--lm-okt)}
.lm-day.today{outline:3px solid var(--gold);outline-offset:-1px;background:var(--lm-osoft)}
.lm-day.today .lm-st,.lm .lm-day.today .lm-dt{color:var(--ink)}
.lm-lamps{display:flex;align-items:center;gap:16px;padding:18px;margin-bottom:16px}
.lm-lamps .lm-big{font:700 48px/1 "Baloo Da 2",sans-serif;color:var(--lm-gi)}
.lm-lamps .lm-lof{font-size:18px}
.lm-lamps svg{width:52px;height:52px;flex:none;color:var(--lm-ono);background:var(--gold);border-radius:50%;padding:9px}
.lm-bar{height:10px;border-radius:6px;background:var(--card);border:1px solid var(--lm-gline);overflow:hidden;margin-top:8px}
.lm-bar i{display:block;height:100%;background:var(--green)}
/* status pills: soft tint + ink-token text, readable in both modes */
.lm-st-lit,.lm-st-weak,.lm-st-due,.lm-st-learn{display:inline-block;font-weight:700;font-size:13px;line-height:1.3;padding:2px 10px;border-radius:999px;border:1px solid}
.lm-st-lit{color:var(--lm-okt);background:var(--lm-oksoft);border-color:color-mix(in srgb,var(--ok) 45%,transparent)}
.lm-st-weak{color:var(--lm-bdt);background:var(--lm-bdsoft);border-color:color-mix(in srgb,var(--bad) 45%,transparent)}
.lm-st-due{color:var(--lm-ot);background:var(--lm-osoft);border-color:color-mix(in srgb,var(--gold) 60%,transparent)}
.lm-st-learn{color:var(--muted);background:var(--lm-c2);border-color:var(--line);font-weight:600}
.lm-empty{padding:24px;text-align:center;color:var(--muted)}
.lm-key{margin-top:26px}
@media(max-width:600px){.lm-stack thead{display:none}.lm-stack tr{display:grid;padding:10px 0;border-bottom:1px solid var(--line)}.lm-stack td{border:0;padding:3px 0}.lm-stack td[data-l]::before{content:attr(data-l);display:block;font-size:12px;font-weight:700;color:var(--muted)}}
@media(max-width:600px){
.lm-vtable thead{display:none}.lm-vtable tr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px 8px;padding:12px 0;border-bottom:1px solid var(--line)}
.lm-vtable td{border:0;padding:2px 0}.lm-vtable td:first-child{grid-column:1/-1}.lm-vtable td:last-child{display:none}
.lm-vtable td:not(:first-child)::before{content:attr(data-l);display:block;font-size:12px;font-weight:700;color:var(--muted)}
.lm-mine thead{display:none}.lm-mine tr{display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px;padding:12px 0;border-bottom:1px solid var(--line)}
.lm-mine td{border:0;padding:0;font-size:14px}.lm-mine td:first-child{flex-basis:100%;font-size:15px;margin-bottom:4px}.lm-mine td:last-child::before{content:'Next review: ';color:var(--muted)}
}

.lm-ro1{font:600 21px/1.25 "Hind Siliguri",system-ui,sans-serif;color:var(--ink)}
.lm-row .lm-ro1{font-size:23px}
.lm-tri{display:grid;gap:1px}
.lm-tri.lm-m .lm-ro1{font-size:18px}
.lm-tri.lm-xl .lm-ro1{font-size:36px;line-height:1.05;font-family:"Baloo Da 2","Hind Siliguri",sans-serif}
.lm-tri .lm-en{font-size:14px}
.lm-tri .lm-bn{font-size:15px;font-weight:500;color:var(--muted)}
.lm-sbn{font-size:15px;font-weight:500}
.lm.lm-ns .lm-opt{display:none!important}
.lm-exl{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 0}
.lm-ri{color:var(--lm-gi);font-weight:600}
.lm-num .lm-ro1{font-size:18px}.lm-num .lm-bn{font-size:14px;color:var(--muted)}
.lm-mpi .lm-ro1{color:var(--ink)}.lm-mpi .lm-tri .lm-en,.lm-mpi .lm-tri .lm-bn{color:var(--muted)}
.lm-rules{padding:16px 18px;margin-bottom:16px}
.lm-rules>b{font:700 19px/1.2 "Baloo Da 2","Hind Siliguri",sans-serif;color:var(--lm-gi)}
.lm-rules ol{margin:8px 0 0;padding-left:22px;display:grid;gap:4px}
.lm-rules li b{color:var(--lm-gi)}
.lm-rules li::marker{color:var(--lm-gi);font-weight:700}
.lm-ldn{font:700 13px "Hind Siliguri",sans-serif;color:var(--muted)}
.lm-lt{font:700 21px/1.15 "Baloo Da 2","Hind Siliguri",sans-serif;margin:2px 0}
.lm-lg{font-size:14px;margin-top:4px;color:var(--lm-gi);font-weight:600}
.lm-cards{display:grid;gap:12px;width:100%}
.lm-row.open .lm-detail{grid-template-columns:minmax(0,1fr)}
/* lesson cards: neutral raised surface, one tint per card type, labels in green ink */
.lm-lc{padding:12px 14px;border-radius:14px;background:var(--lm-c2);color:var(--ink);border:1px solid var(--line)}
.lm-lc .lm-ro1{color:var(--ink)}.lm-lc .lm-en,.lm-lc .lm-bn{color:var(--muted)}
.lm-lc p{margin:4px 0 6px;font-size:16px;line-height:1.5}
.lm-lc h4{margin:2px 0 4px;font:700 19px/1.15 "Baloo Da 2",sans-serif}
.lm-lct{font:700 12px/1 "Hind Siliguri",sans-serif;color:var(--lm-gi);margin-bottom:6px;letter-spacing:.04em;text-transform:uppercase}
.lm-lc-grammar,.lm-lc-compare{background:var(--lm-gsoft);border-color:var(--lm-gline)}
.lm-lc-tip{background:var(--lm-osoft);border-color:color-mix(in srgb,var(--gold) 55%,var(--line))}
.lm-lc-tip .lm-lct{color:var(--lm-oi)}
.lm-lc-intro,.lm-lc-vocab,.lm-lc-dialogue{background:var(--card)}
.lm-pat{font:600 17px/1.3 "Hind Siliguri",sans-serif;background:var(--card);border:2px dashed var(--lm-gi);border-radius:10px;padding:8px 12px;margin:6px 0;color:var(--lm-gi);overflow-wrap:anywhere}
.lm-cmpr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 14px;padding:6px 0;border-top:1px solid var(--lm-gline)}
.lm-cmpn{grid-column:1/-1;font-size:14px;color:var(--muted)}
@media(max-width:520px){.lm-cmpr{grid-template-columns:minmax(0,1fr)}}
.lm-dlg{display:grid;gap:6px}
.lm-dl{background:var(--lm-c2);border-radius:12px;padding:4px 10px;margin-right:12%}
.lm-dl.me{margin:0 0 0 12%;background:var(--lm-gsoft);border:1px solid var(--lm-gline)}
.lm-who{font:700 12px "Hind Siliguri",sans-serif;color:var(--muted)}
.lm-dl.me .lm-who{color:var(--lm-gi)}
.lm-ans summary{cursor:pointer;font-weight:700;color:var(--lm-gi);min-height:44px;display:flex;align-items:center}
.lm-lc-try{background:var(--card);border:1.5px dashed var(--lm-gline)}
.lm-vgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:0 18px}
.lm-gs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:12px}
.lm-gc{padding:12px}
.lm-gc .lm-lc{background:transparent;color:inherit;padding:4px 0 0;border:0}
.lm-gc .lm-lc .lm-ro1{color:inherit}.lm-gc .lm-lc .lm-en,.lm-gc .lm-lc .lm-bn{color:var(--muted)}
.lm-gc .lm-pat{background:var(--lm-gsoft)}
.lm-num .lm-d .lm-opt{display:inline}
.lm.lm-ns .lm-num .lm-d .lm-opt{display:none!important}
/* v3: lesson gallery */
.lm-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.lm-lprog{padding:16px;margin-bottom:8px;display:grid;gap:10px}
.lm-lpt{display:flex;align-items:baseline;gap:10px;font-size:18px;flex-wrap:wrap}
.lm-lpt .lm-big{font:800 44px/1 "Baloo Da 2",sans-serif;color:var(--lm-gi)}
.lm-pbar{display:block;flex:1;height:10px;border-radius:6px;background:var(--lm-c2);border:1px solid var(--line);overflow:hidden}
.lm-pbar i{display:block;height:100%;border-radius:6px;background:var(--green)}
.lm-lprog .lm-pbar{background:var(--card);border-color:var(--lm-gline)}
.lm-pbar-big{height:14px;flex:none}
.lm-lvbars{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:4px 14px}
.lm-lvb{display:flex;align-items:center;gap:10px;min-height:44px;padding:0 6px;margin:0 -6px;border:0;border-radius:10px;background:transparent;color:var(--ink);font:600 15px "Hind Siliguri",sans-serif;cursor:pointer;text-align:left}
.lm-lvb:hover{background:color-mix(in srgb,var(--green) 10%,transparent)}
.lm-lvbn{font-weight:700;min-width:58px;white-space:nowrap;color:var(--lm-gi)}.lm-lvbc{font-size:14px;color:var(--muted);min-width:34px;text-align:right}
/* the one accent on the Lessons page: today's lesson (marigold fill, ink text) */
.lm-go{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:52px;padding:10px 16px;border:0;border-radius:14px;background:var(--gold);color:var(--lm-ono);font:700 17px/1.2 "Baloo Da 2","Hind Siliguri",sans-serif;cursor:pointer;text-align:left;box-shadow:0 2px 0 color-mix(in srgb,var(--gold) 55%,var(--ink))}
.lm-go:hover{background:color-mix(in srgb,var(--gold) 90%,var(--ink))}
.lm-go svg{width:22px;height:22px;flex:none}
.lm-go-sm{width:auto;min-height:48px;font-size:16px;margin-top:10px}
.lm-alldone{margin:0;color:var(--muted)}
.lm-lsec{margin:28px 0 8px;scroll-margin-top:76px}
.lm-lsh{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.lm-lsh h3{font-size:24px;color:var(--ink)}
.lm-lsh .lm-when{margin-left:0}
.lm-cando{margin:6px 0 8px;color:var(--ink);font-size:15.5px;max-width:66ch}
.lm-cando b{color:var(--lm-gi)}
.lm-lsp{display:flex;align-items:center;gap:10px;font-size:14px;color:var(--muted);margin-bottom:12px;max-width:420px}
.lm-lsp span:last-child{white-space:nowrap}
.lm-lgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
@media(min-width:700px){.lm-lgrid{grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:14px}}
.lm-lcard{display:flex;flex-direction:column;padding:0;border-radius:16px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font:inherit;text-align:left;cursor:pointer;overflow:hidden;box-shadow:0 2px 0 var(--line);transition:transform .15s ease,box-shadow .15s ease}
.lm-lcard:hover{transform:translateY(-2px);box-shadow:0 6px 14px rgba(43,36,33,.14);border-color:var(--lm-gline)}
.lm-lcard:focus-visible{outline:3px solid var(--lm-focus);outline-offset:2px}
.lm-thumb{position:relative;display:block;aspect-ratio:5/4;background:var(--tea);overflow:hidden;border-bottom:1px solid var(--line)}
.lm-thumb svg{display:block;width:100%;height:100%}
.lm-lgrid .lm-thumb *{animation-play-state:paused!important}
.lm-thumb .lm-lst{position:absolute;left:6px;top:6px}
.lm-lcb{display:flex;flex-direction:column;gap:2px;padding:8px 10px 12px}
.lm-lcard .lm-lt{font-size:17px;line-height:1.15;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.lm-lcard .lm-lg{font-size:13px;margin-top:2px;font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.lm-lcard .lm-ldn{font-size:12.5px}
/* lesson status pills sit on artwork: always opaque, fill + matching on-colour text */
.lm-lst{display:inline-flex;align-items:center;gap:4px;font:700 12.5px/1 "Hind Siliguri",sans-serif;padding:5px 9px 5px 7px;border-radius:999px;white-space:nowrap;border:1.5px solid transparent;box-shadow:0 1px 2px rgba(43,36,33,.2)}
.lm-lst svg{width:14px;height:14px;flex:none}
.lm-s-done{background:var(--ok);color:var(--lm-onok);border-color:var(--ok)}
.lm-s-today{background:var(--gold);color:var(--lm-ono);border-color:color-mix(in srgb,var(--gold) 55%,var(--ink))}
.lm-s-tomorrow{background:var(--card);color:var(--lm-oi);border-color:var(--gold)}
.lm-s-open{background:var(--card);color:var(--lm-gi);border-color:var(--lm-gi)}
.lm-s-later{background:var(--lm-c2);color:var(--muted);border-color:var(--lm-fl)}
.lm-c-today.lm-lcard{border:3px solid var(--gold);box-shadow:0 0 0 3px color-mix(in srgb,var(--gold) 28%,transparent)}
.lm-c-done.lm-lcard{border-color:color-mix(in srgb,var(--ok) 45%,var(--line))}
.lm-c-later.lm-lcard{border-style:dashed;box-shadow:none;background:var(--bg)}
.lm-c-later .lm-thumb svg{filter:saturate(.5);opacity:.8}
.lm-c-later .lm-lt{color:var(--ink)}
.lm-ld{display:grid;gap:12px}
.lm-ldbar{display:flex;align-items:center;justify-content:space-between;gap:10px}
.lm-back{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:6px 16px 6px 10px;border-radius:999px;border:1.5px solid var(--lm-fl);background:var(--card);color:var(--ink);font:600 15px "Hind Siliguri",sans-serif;cursor:pointer}
.lm-back:hover{border-color:var(--lm-gi)}
.lm-back svg{width:20px;height:20px}
.lm-back2{justify-self:center;margin-top:6px}
.lm-banner{border-radius:18px;overflow:hidden;aspect-ratio:400/160;background:var(--tea);border:1.5px solid var(--line)}
.lm-banner svg{display:block;width:100%;height:100%}
.lm-ld.lm-c-later .lm-banner svg{filter:saturate(.6)}
.lm-ldh h2{font-size:clamp(26px,7vw,38px);color:var(--ink);line-height:1.1;margin:2px 0 4px}
.lm-ldh h2:focus{outline:none}
.lm-goal{margin:0;font-size:16px;color:var(--muted)}
.lm-prev{margin:10px 0 0;padding:10px 12px;border-radius:12px;border:1.5px dashed var(--lm-fl);font-size:15px;color:var(--ink);background:var(--lm-c2)}
.lm-ldnav{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px}
.lm-nb{display:flex;align-items:center;gap:8px;min-height:56px;padding:8px 12px;border-radius:14px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font:600 15px/1.2 "Hind Siliguri",sans-serif;text-align:left;cursor:pointer}
.lm-nb:hover{border-color:var(--lm-gi)}
.lm-nb-next{justify-content:flex-end;text-align:right}
.lm-nb svg{width:20px;height:20px;flex:none;color:var(--lm-gi)}
.lm-nb small{display:block;font-size:12.5px;font-weight:700;color:var(--muted)}
/* culture fun fact: brick-tinted card (tea tokens), ink text */
.lm-lc-culture{position:relative;background:var(--tea);border:1.5px dashed var(--tea2);padding:14px 16px 12px}
.lm-cbadge{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 4px;border-radius:999px;background:var(--card);border:1px solid var(--tea2);color:var(--ink);font:700 12.5px/1 "Hind Siliguri",sans-serif;letter-spacing:.03em;text-transform:uppercase;margin-bottom:6px}
.lm-cbadge svg{width:22px;height:22px;flex:none}
.lm-lc-culture h4{color:var(--ink)}
.lm-lc-culture .lm-en,.lm-lc-culture .lm-bn{color:var(--muted)}
.lm-src{margin:8px 0 0!important;font-size:13.5px!important;color:var(--muted)}
.lm-src a{color:var(--lm-gi);font-weight:600;text-underline-offset:2px;padding:4px 0}
.lm-src a:focus-visible{outline:3px solid var(--lm-focus);outline-offset:2px;border-radius:4px}
.lm-ff{display:grid;gap:8px;align-content:start}
.lm-ffo{margin:0;justify-self:start}
@media (prefers-reduced-motion:reduce){.lm-lcard:hover{transform:none}}
@media (prefers-reduced-motion:reduce){.lm *{animation:none!important;transition:none!important}}
`;

/* ---------- sections ---------- */
const R = {};

R.phrases = (el, st) => {
  const items = allItems();
  const sits = [...new Set(items.filter(i => i.sit).map(i => i.sit))];
  const cats = Object.keys(CATS).filter(c => c !== 'phrase' && items.some(i => i.cat === c));
  st.filter = st.filter || 'all'; st.q = st.q || ''; st.limit = 60;
  el.innerHTML = `<div class="lm-head"><h2>Phrasebook</h2><p>Every word and phrase in the course, in romanized Bangla. Tap a row for a picture and an example; tap the speaker to hear it, the snail for slow. Search works in English, romanization or Bangla script.</p></div>
  <label class="lm-search">${ICON.search}<input type="search" id="lm-q" placeholder="Search English, romanization or Bangla" value="${esc(st.q)}" autocomplete="off" aria-label="Search phrases"></label>
  <div class="lm-chips" role="group" aria-label="Filter">
    <button type="button" class="lm-chip" data-f="all">All</button>
    ${sits.map(s => `<button type="button" class="lm-chip" data-f="sit:${esc(s)}">${esc(s)}</button>`).join('')}
    ${cats.map(c => `<button type="button" class="lm-chip" data-f="cat:${c}">${esc(CATS[c])}</button>`).join('')}
  </div><div class="lm-count" id="lm-count"></div><div class="lm-list" id="lm-list"></div><button type="button" class="lm-more" id="lm-more" hidden>Show more</button>`;
  const list = el.querySelector('#lm-list'), more = el.querySelector('#lm-more'), count = el.querySelector('#lm-count');
  const norm = s => String(s || '').toLowerCase().normalize('NFC');
  const draw = () => {
    el.querySelectorAll('.lm-chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === st.filter)));
    const q = norm(st.q).trim();
    let res = items.filter(i => {
      if (st.filter.startsWith('sit:') && i.sit !== st.filter.slice(4)) return false;
      if (st.filter.startsWith('cat:') && i.cat !== st.filter.slice(4)) return false;
      if (!q) return true;
      const fold = x => norm(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return norm(i.bn).includes(q) || fold(i.ro).includes(fold(q)) || norm(i.en).includes(q);
    });
    count.textContent = res.length === 1 ? '1 entry' : res.length + ' entries';
    list.innerHTML = res.slice(0, st.limit).map(i => `<div class="lm-card lm-row" data-id="${esc(i.id)}" tabindex="0" role="button" aria-expanded="false">
      <div class="lm-ro1">${esc(i.ro)}</div>${pair(clean(i.bn), i.ro)}
      <div class="lm-meta"><span class="lm-en">${esc(i.en)}</span>${lvChip(i.lv)}<span class="lm-bn lm-opt lm-sbn">${esc(i.bn)}</span></div>
      <div class="lm-detail"></div></div>`).join('') || `<div class="lm-empty">Nothing matches "${esc(st.q)}". Try English, or romanization like "bhalo".</div>`;
    more.hidden = res.length <= st.limit;
  };
  el.querySelector('#lm-q').addEventListener('input', e => { st.q = e.target.value; st.limit = 60; draw(); });
  el.addEventListener('click', e => {
    const f = e.target.closest('.lm-chip'); if (f) { st.filter = f.dataset.f; st.limit = 60; draw(); return; }
    if (e.target.closest('#lm-more')) { st.limit += 60; draw(); return; }
    if (e.target.closest('button,a,input')) return;
    const row = e.target.closest('.lm-row'); if (row) toggleRow(row);
  });
  el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('lm-row')) { e.preventDefault(); toggleRow(e.target); } });
  function toggleRow(row) {
    const open = !row.classList.contains('open');
    row.classList.toggle('open', open); row.setAttribute('aria-expanded', String(open));
    if (!open) return;
    const it = items.find(x => x.id === row.dataset.id) || {};
    const d = row.querySelector('.lm-detail');
    if (d.dataset.done) return; d.dataset.done = '1';
    const pic = sceneSvg(it);
    let extra = '';
    if (it.ex) extra += `<div class="lm-ex"><div class="lm-en lm-lab">Example</div><div class="lm-exl">${tri(it.ex.bn, it.ex.ro, it.ex.en, 'm')}${speak(it.ex.bn, {ro: roC(it.ex.ro)})}</div></div>`;
    if (it.ami) extra += `<div class="lm-ex"><div class="lm-en lm-lab">Forms</div><div>ami <b class="lm-ro">${esc(it.ami)}</b> · tumi <b class="lm-ro">${esc(it.tumi)}</b> · apni <b class="lm-ro">${esc(it.apni)}</b></div></div>`;
    if (it.note) extra += `<div class="lm-ex lm-en">${esc(it.note)}</div>`;
    if (it.sit) extra += `<div class="lm-ex lm-en">Situation: ${esc(it.sit)}</div>`;
    if (!extra) extra = `<div class="lm-ex lm-en">Say it out loud twice after the audio: copy the rhythm, not just the sounds.</div>`;
    if (pic) d.classList.add('has-pic');
    d.innerHTML = (pic ? `<div class="lm-pic">${pic}</div>` : '') + `<div class="lm-xgrid">${extra}</div>`;
  }
  draw();
};

R.script = el => {
  const flat = SCRIPT.flatMap(g => g.letters);
  el.innerHTML = `<div class="lm-head"><h2>Bangla script <span class="lm-when">After day 30</span></h2><p>The 30-day challenge is about speaking and listening, so it uses romanized Bangla. Reading the script is the next step once you finish. It's here whenever you're curious: about 50 letters, close to phonetic, so once you know them you can sound out almost any word. Tap a letter to hear it and see a word that uses it.</p></div>
  ${SCRIPT.map(g => `<section class="lm-group${g.id === 'pairs' ? ' lm-pairs' : ''}"><h3>${esc(g.title)}<span class="lm-when">${esc(g.when)}</span></h3><p class="lm-note">${esc(g.note)}</p>
    <div class="lm-letters">${g.id === 'pairs'
      ? chunk(g.letters, 2).map(p => `<div class="lm-pairbox">${p.map(letterCard).join('')}</div>`).join('')
      : g.letters.map(letterCard).join('')}</div></section>`).join('')}
  <section class="lm-group lm-key"><h3>How this app spells Bangla in English letters</h3><p class="lm-note">One scheme everywhere: the game, Didi and this page. Capitals only ever mean the curled-back sounds.</p>
  <table class="lm-table lm-stack"><thead><tr><th>Sound</th><th>Letters</th><th>Written</th><th>Example</th></tr></thead><tbody>
  ${ROMAN.map(r => `<tr><td data-l="Sound">${esc(r[0])}</td><td data-l="Letters"><span class="lm-bn" style="font-size:20px">${esc(r[1])}</span></td><td data-l="Written"><b class="lm-ro">${esc(r[2])}</b></td><td data-l="Example">${esc(r[3])}</td></tr>`).join('')}
  </tbody></table></section>
  <div class="lm-ex-panel" id="lm-xp" hidden aria-live="polite"></div>`;
  const xp = el.querySelector('#lm-xp');
  el.addEventListener('click', e => {
    const b = e.target.closest('.lm-letter'); if (!b) return;
    const L = flat[+b.dataset.i];
    el.querySelectorAll('.lm-letter.on').forEach(x => x.classList.remove('on')); b.classList.add('on');
    say(L[0].length > 1 && /্/.test(L[0]) ? L[3] : L[0], {ro: L[0].length > 1 && /্/.test(L[0]) ? roC(L[4]) : L[1]});
    xp.hidden = false;
    xp.innerHTML = `<div class="lm-bn lm-xbig">${esc(L[0])}</div><div class="lm-txt"><div class="lm-bn lm-keep">${esc(L[3])}</div><div class="lm-ro">${esc(L[4])}</div><div class="lm-en">${esc(L[5])}</div></div>${pair(L[3], L[4])}`;
  });
  function letterCard(L) { const i = flat.indexOf(L); return `<button type="button" class="lm-letter" data-i="${i}" aria-label="${esc(L[0] + ', ' + L[1] + ', as in ' + L[4])}">${L[2] ? `<span class="lm-sign">${esc('◌' + L[2])}</span>` : ''}<span class="lm-big">${esc(L[0])}</span><span class="lm-r">${esc(L[1])}</span></button>`; }
};
function chunk(a, n) { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; }

R.sounds = el => {
  el.innerHTML = `<div class="lm-head"><h2>Sounds that trip English speakers</h2><p>Four sounds cause most beginner mistakes: breath, the two kinds of t and d, the hidden o, and nasal vowels. Play each pair a few times and say both out loud. Didi will gently fix these in conversation.</p></div>
  <div class="lm-sounds">${SOUNDS.map(s => `<div class="lm-card lm-sound"><h3>${esc(s.t)}</h3><p>${esc(s.how)}</p><div class="lm-mp">${s.pairs.map(mpi).join('')}</div></div>`).join('')}</div>
  <p class="lm-count" style="margin-top:18px">In much of Bangladesh nasal vowels and the r / R difference are softer, so you'll hear variation. Aim for the standard sounds; people will understand small slips.</p>`;
};

R.verbs = (el, st) => {
  const verbs = (W.WORDS || []).filter(w => w.cat === 'verb');
  st.vq = st.vq || '';
  el.innerHTML = `<div class="lm-head lm-verbs"><h2>Verbs, present tense</h2><p>Verbs change by person and politeness, never by gender or number. Learn the three "you" forms together. He/she takes the tumi ending with -e (she kore), and "they" uses the polite -en form (tara koren).</p></div>
  <label class="lm-search" style="margin-bottom:12px">${ICON.search}<input type="search" id="lm-vq" placeholder="Search verbs (eat, khawa, khai)" value="${esc(st.vq)}" aria-label="Search verbs"></label>
  <table class="lm-table lm-vtable"><thead><tr><th>Verb</th><th>ami (I)</th><th>tumi (you, friend)</th><th>apni (you, polite)</th><th>Level</th></tr></thead><tbody id="lm-vb"></tbody></table>
  <div class="lm-card" style="padding:16px;margin-top:20px"><h3 style="font-size:20px;margin-bottom:6px">Fixed "I feel" patterns</h3>
  <p style="margin:0 0 10px;font-size:15px">The person takes -r and the verb stays the same. Some of the most useful sentences in the language.</p>
  <div class="lm-mp">${[['আমার ভালো লাগে', 'amar bhalo lage', 'I like it'], ['আমার ... লাগবে', 'amar … lagbe', 'I need …'], ['আমার মনে হয়', 'amar mone hoy', 'I think'], ['আমার খিদে পেয়েছে', 'amar khide peyechhe', 'I\'m hungry']].map(mpi).join('')}</div></div>`;
  const tb = el.querySelector('#lm-vb');
  const draw = () => {
    const q = st.vq.toLowerCase().trim();
    const res = verbs.filter(v => !q || [v.bn, v.ro, v.en, v.ami, v.tumi, v.apni].some(s => String(s).toLowerCase().includes(q)));
    tb.innerHTML = res.map(v => `<tr><td data-l="Verb"><div class="lm-cell">${tri(v.bn, v.ro, v.en, 'm')}${speak(v.bn, {ro: roC(v.ro)})}</div></td>
      <td data-l="ami (I)"><span class="lm-vf lm-ro">${esc(v.ami)}</span></td>
      <td data-l="tumi"><span class="lm-vf lm-ro">${esc(v.tumi)}</span></td>
      <td data-l="apni"><span class="lm-vf lm-ro">${esc(v.apni)}</span></td>
      <td data-l="Level">${lvChip(v.lv)}</td></tr>`).join('') || `<tr><td colspan="5" class="lm-empty">No verb matches.</td></tr>`;
  };
  el.querySelector('#lm-vq').addEventListener('input', e => { st.vq = e.target.value; draw(); });
  draw();
};

R.numbers = (el, st) => {
  st.n = st.n || 50;
  el.innerHTML = `<div class="lm-head"><h2>Numbers 1 to 100</h2><p>Every number up to 100 has its own word, and many are irregular. Learn 1 to 20 and the tens first (shaded), then pick up the rest from prices and times. Counting things adds -Ta: ekTa, duiTo, tinTe.</p></div>
  <div class="lm-card lm-price"><div><h3>Price builder</h3><p>Pick a price and hear how the tea-stall owner says it.</p>
    <input type="range" min="1" max="100" value="${st.n}" id="lm-pr" aria-label="Price in taka">
    <div class="lm-steps"><button type="button" data-d="-10">−10</button><button type="button" data-d="-1">−1</button><button type="button" data-d="1">+1</button><button type="button" data-d="10">+10</button></div></div>
    <div class="lm-tag" id="lm-tag"></div></div>
  <div class="lm-numgrid">${NUMS.map(n => `<button type="button" class="lm-num${(n.n <= 20 || n.n % 10 === 0) ? ' tens' : ''}" data-n="${n.n}" aria-label="${n.n}, ${esc(n.ro)}"><span class="lm-d">${n.n}<span class="lm-opt"> · ${digits(n.n)}</span></span><span class="lm-ro1">${esc(n.ro)}</span><span class="lm-bn lm-opt">${esc(n.bn)}</span></button>`).join('')}</div>
  <p class="lm-count" style="margin-top:14px">Bigger: hajar (1,000), lakh (100,000). Half: ordhek, 1½: deR, 2½: aRai.</p>`;
  const tag = el.querySelector('#lm-tag'), rng = el.querySelector('#lm-pr');
  const draw = () => {
    const n = NUMS[st.n - 1]; rng.value = st.n;
    const bn = n.bn + ' টাকা';
    tag.innerHTML = `<div class="lm-txt"><div class="lm-en lm-lab">${st.n} Taka</div><div class="lm-ro1">${esc(n.ro)} Taka</div><div class="lm-bn lm-opt">${esc(bn)}</div><div class="lm-en">"${st.n} taka"</div></div>${pair(bn, n.ro + ' Taka')}`;
  };
  rng.addEventListener('input', () => { st.n = +rng.value; draw(); });
  rng.addEventListener('change', () => say(NUMS[st.n - 1].bn + ' টাকা', {ro: NUMS[st.n - 1].ro + ' Taka'}));
  el.addEventListener('click', e => {
    const s = e.target.closest('[data-d]'); if (s) { st.n = Math.min(100, Math.max(1, st.n + (+s.dataset.d))); draw(); say(NUMS[st.n - 1].bn + ' টাকা', {ro: NUMS[st.n - 1].ro + ' Taka'}); return; }
    const b = e.target.closest('.lm-num'); if (b) { el.querySelectorAll('.lm-num.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); say(NUMS[+b.dataset.n - 1].bn, {ro: NUMS[+b.dataset.n - 1].ro}); st.n = +b.dataset.n; draw(); }
  });
  draw();
};

R.bdk = el => {
  el.innerHTML = `<div class="lm-head"><h2>Bangladesh or Kolkata?</h2><p>Both speak the same standard Bangla and understand each other. About 15 everyday words differ. This app uses the Bangladesh word by default, since that's who you'll be talking to; the Kolkata word is good to recognize.</p></div>
  <table class="lm-table lm-stack"><thead><tr><th>English</th><th>Bangladesh (use this)</th><th>Kolkata (recognize)</th></tr></thead><tbody>
  ${BDK.map(r => `<tr><td data-l="English"><b>${esc(r[0])}</b></td><td data-l="Bangladesh"><span class="lm-cell">${tri(r[1], r[2], '', 'm')}${speak(clean(r[1]), {ro: roC(r[2])})}</span></td><td data-l="Kolkata"><span class="lm-cell lm-kol">${tri(r[3], r[4], '', 'm')}${speak(clean(r[3]), {ro: roC(r[4])})}</span></td></tr>`).join('')}
  </tbody></table>
  <p class="lm-count" style="margin-top:14px">Sylheti (most of the UK Bangladeshi community) and Chittagonian differ more. Learn the standard first: speakers of both understand it.</p>`;
};

R.you = el => {
  el.innerHTML = `<div class="lm-head"><h2>Three ways to say "you"</h2><p>Bangla marks respect in the pronoun and the verb ending, not with "please". When unsure, use apni.</p></div>
  <div class="lm-you">${YOU.map(y => `<div class="lm-card lm-yc"><span class="lm-t">${esc(y.tag)}</span><h3>${esc(y.lvl)}</h3>
    <div class="lm-yrow">${tri(y.bn, y.ro, '', 'xl')}${speak(y.bn, {ro: roC(y.ro)})}</div>
    <div class="lm-yrow">${tri(y.ex, y.exr, 'you do', 'm')}${speak(y.ex, {ro: roC(y.exr)})}</div>
    <p class="lm-en" style="margin:4px 0 0">${esc(y.use)}</p></div>`).join('')}</div>
  <div class="lm-card" style="padding:16px;margin-top:16px"><h3 style="font-size:20px;margin-bottom:8px">Same question, two levels</h3>
  <div class="lm-mp">${[['কেমন আছেন?', 'kemon achhen?', 'How are you? (apni)'], ['কেমন আছো?', 'kemon achho?', 'How are you? (tumi)'], ['ভালো থাকবেন', 'bhalo thakben', 'Take care (apni)'], ['ভালো থেকো', 'bhalo theko', 'Take care (tumi)']].map(mpi).join('')}</div></div>`;
};

R.culture = el => {
  const facts = [];
  lessons().forEach(l => (l.cards || []).forEach(c => { if (c && c.type === 'culture') facts.push({day: l.day, c}); }));
  el.innerHTML = `<div class="lm-head"><h2>Customs that shape the words</h2><p>A few things every Bangladeshi will assume you know. They make your Bangla sound warm instead of textbook.</p></div>
  <div class="lm-cult">${CULTURE.map(c => `<div class="lm-card lm-cc"><h3><span>${esc(c.t)}</span>${speak(c.say, {ro: c.sayRo})}</h3><p>${esc(c.b).replace(/\*([^*]+)\*/g, '<i class="lm-ri">$1</i>')}</p></div>`).join('')}</div>
  ${facts.length ? `<section class="lm-group" aria-labelledby="lm-ffh"><h3 id="lm-ffh">Fun facts from the lessons</h3><p class="lm-note">Every culture card from the 30 lessons, in the order you meet them.</p>
  <div class="lm-cult">${facts.map(f => `<div class="lm-ff">${cultureCard(f.c, f.day)}<button type="button" class="lm-more lm-ffo" data-open-lesson="${f.day}">Open the Day ${f.day} lesson</button></div>`).join('')}</div></section>` : ''}`;
  el.addEventListener('click', e => { const b = e.target.closest('[data-open-lesson]'); if (b) { jumpLesson = +b.dataset.openLesson; Learn.show('lessons'); } });
};

R.path = el => {
  const p = progress() || {};
  const day = p.day || 1, done = new Set(p.episodesDone || []);
  const eps = W.EPISODES || [];
  el.innerHTML = `<div class="lm-head"><h2>Your 30-day path</h2><p>Five levels, from your first word to a five-minute chat on Day 30. Each level ends with a boss conversation that tests speaking, not tapping. ${p.doneToday ? `Today's day is done; <b>Day ${day}</b> opens tomorrow.` : `You're on <b>Day ${day}</b>.`}</p></div>
  <div class="lm-path">${LEVELS.map(L => {
    const now = day >= L.days[0] && day <= L.days[1];
    const days = []; for (let d = L.days[0]; d <= L.days[1]; d++) days.push(d);
    return `<div class="lm-card lm-lvl${now ? ' now' : ''}"><h3>${esc(L.name)} <span class="lm-when">Days ${L.days[0]}–${L.days[1]}</span></h3>
    <dl><dt>You can</dt><dd>${esc(L.goal)}</dd><dt>Grammar</dt><dd>${esc(L.grammar)}</dd><dt>Boss</dt><dd>${esc(L.boss)}</dd></dl>
    <div class="lm-days">${days.map(d => { const ep = eps[d - 1] || {}; const boss = ep.boss || [7, 14, 21, 30].includes(d);
      const status = done.has(d) ? 'Done' : d === day ? (p.doneToday ? 'Next' : 'Today') : d < day ? '' : '';
      return `<div class="lm-day${boss ? ' boss' : ''}${done.has(d) ? ' done' : ''}${d === day ? ' today' : ''}"><span class="lm-dn">Day ${d}</span><span><span>${esc(ep.title || (boss ? 'Boss day' : 'Episode'))}</span>${ep.customer || ep.theme ? `<br><span class="lm-dt">${esc([ep.customer ? cap(ep.customer) : '', ep.theme || ''].filter(Boolean).join(' · '))}</span>` : ''}</span><span class="lm-st">${boss ? 'Boss' : ''}${status ? (boss ? ' · ' : '') + status : ''}</span></div>`; }).join('')}</div></div>`;
  }).join('')}</div>
  <div class="lm-card" style="padding:16px"><h3 style="font-size:20px;margin-bottom:6px">After Day 30</h3><p style="margin:0;font-size:15px">Next comes reading: learn the Bangla script (see the last section here) and start switching from romanization to script. Habits take about 66 days to become automatic, so keep a light 10-minute routine going. Bring in a real person by week 3 or 4: a tutor, or a voice note to a Bangla-speaking friend. Months 2 and 3: grow to about 1,000 words and listen to Bangladeshi natoks and songs.</p></div>`;
};
const cap = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);

R.mine = el => {
  const p = progress();
  const ids = p && p.items ? Object.keys(p.items) : [];
  const recs = ids.map(id => ({id, s: p.items[id], it: itemById(id)})).filter(r => r.it);
  const lit = recs.filter(r => r.s.lit).length, total = recs.length;
  const today = todayStr();
  const isDue = s => s && s.due && String(s.due) <= today;
  recs.sort((a, b) => (b.s.weak - a.s.weak) || ((isDue(b.s) ? 1 : 0) - (isDue(a.s) ? 1 : 0)) || String(a.s.due || '').localeCompare(String(b.s.due || '')));
  const pct = total ? Math.round(lit / total * 100) : 0;
  el.innerHTML = `<div class="lm-head"><h2>My words</h2><p>Every phrase you've met is a lamp on your stall. A lamp lights once you've recalled it correctly on two different days. Words Didi marks as weak come back first.</p></div>
  <div class="lm-card lm-lamps">${ICON.lamp}<div style="flex:1"><div><span class="lm-big">${lit}</span> <span class="lm-lof">of ${total} lamps lit</span></div><div class="lm-bar"><i style="width:${pct}%"></i></div></div></div>
  ${total ? `<table class="lm-table lm-mine"><thead><tr><th>Phrase</th><th>Status</th><th>Next review</th></tr></thead><tbody>
  ${recs.map(r => { const st = r.s.weak ? '<span class="lm-st-weak">Weak</span>' : r.s.lit ? '<span class="lm-st-lit">Lit</span>' : isDue(r.s) ? '<span class="lm-st-due">Due</span>' : '<span class="lm-st-learn">Learning</span>';
    return `<tr><td data-l="Phrase"><span class="lm-cell">${tri(r.it.bn, r.it.ro, r.it.en, 'm')}${speak(clean(r.it.bn), {ro: roC(r.it.ro)})}</span></td><td data-l="Status">${st}</td><td data-l="Next review">${esc(fmtDue(r.s.due, today))}</td></tr>`; }).join('')}
  </tbody></table>` : `<div class="lm-card lm-empty">No lamps yet. Play today's Tea Stall episode to meet your first customer and their phrases.</div>`}`;
};
function fmtDue(due, today) {
  if (!due) return '—';
  if (typeof due === 'number') due = new Date(due).toISOString().slice(0, 10);
  if (due <= today) return 'Today';
  const d = new Date(due + 'T12:00:00'), t = new Date(today + 'T12:00:00');
  const n = Math.round((d - t) / 864e5);
  return n === 1 ? 'Tomorrow' : 'In ' + n + ' days';
}

/* ---------- v2: reading romanization ---------- */
const ROMAN_GUIDE = [
  {k: 'o', t: 'o: the round "aw"', how: 'Say it like the o in "law" or "hot". It is the most common vowel in Bangla, hidden inside most consonants. At the end of a word it is usually silent: nam, not "namo".',
    ex: [['কথা', 'kotha', 'word, talk'], ['মন', 'mon', 'mind'], ['বড়', 'boRo', 'big'], ['নাম', 'nam', 'name']]},
  {k: 'a', t: 'a: the open "ah"', how: 'Always the a of "father", never the a of "cat".',
    ex: [['আমি', 'ami', 'I'], ['চা', 'cha', 'tea'], ['ভালো', 'bhalo', 'good']]},
  {k: 'ae', t: 'ae: the "a" of cat', how: 'Two letters, one sound: the short a in "cat". It turns up in a handful of very common words.',
    ex: [['এক', 'aek', 'one'], ['একশো', 'aeksho', 'a hundred']]},
  {k: 'eiu', t: 'e, i, u, oi, ou', how: 'e as in "bed" (or "say"), i as in "see", u as in "food". oi rhymes with "boy", ou with "go" said slowly.',
    ex: [['এখন', 'ekhon', 'now'], ['তুমি', 'tumi', 'you (friend)'], ['দই', 'doi', 'yoghurt'], ['নৌকা', 'nouka', 'boat']]},
  {k: 'h', t: 'An h means a puff of air', how: 'kh, gh, chh, jh, th, dh, ph, bh are the plain sound plus a clear breath. Hold your hand in front of your mouth: you should feel it. It changes meaning, so it matters. th is never the English "th", ph is not f, and bh is not v.',
    ex: [['কাল', 'kal', 'tomorrow'], ['খাল', 'khal', 'canal'], ['বাড়ি', 'baRi', 'house'], ['ভারী', 'bhari', 'heavy'], ['ভাই', 'bhai', 'brother'], ['ফল', 'phol', 'fruit']]},
  {k: 'ch', t: 'ch and chh', how: 'ch is like the ch in "church" but softer, and chh is the same with a puff of air.',
    ex: [['চা', 'cha', 'tea'], ['ছেলে', 'chhele', 'boy'], ['আছি', 'achhi', 'I am (here)']]},
  {k: 'td', t: 't d (small) vs T D (capital)', how: 'Small t and d: the tongue tip touches the back of your top teeth, softer than English. Capital T, Th, D, Dh: curl the tongue tip back behind the gum ridge, close to English t and d. In this app a capital letter never means "start of a sentence", only this curled-back sound.',
    ex: [['তুমি', 'tumi', 'you'], ['টাকা', 'Taka', 'money'], ['দাম', 'dam', 'price'], ['ডাল', 'Dal', 'lentils'], ['থাকি', 'thaki', 'I live'], ['ঠিক', 'Thik', 'right, OK']]},
  {k: 'R', t: 'R: a quick flap', how: 'Capital R is a flap with the tongue curled back, a little like the tt in American "butter". Small r is a light tapped r.',
    ex: [['বড়', 'boRo', 'big'], ['বাড়ি', 'baRi', 'home'], ['রাত', 'rat', 'night']]},
  {k: 'sh', t: 'sh: nearly every "s"', how: 'Bangla has three s-letters and they all usually sound sh. That is why it is Bangladesh, and why "morning" is shokal.',
    ex: [['সব', 'shob', 'all'], ['সকাল', 'shokal', 'morning'], ['শুধু', 'shudhu', 'only']]},
  {k: 'ng', t: 'ng and y', how: 'ng is the sound at the end of "sing". y is a soft glide, as in "yes".',
    ex: [['বাংলা', 'Bangla', 'Bangla'], ['রং', 'rong', 'colour'], ['কোথায়', 'kothay', 'where'], ['হয়', 'hoy', 'happens, is']]},
  {k: 'nasal', t: '~ over a vowel: say it through your nose', how: 'ã, õ and friends are nasal vowels: let air out through the nose on the vowel, with no n after it.',
    ex: [['পাঁচ', 'pãch', 'five'], ['হ্যাঁ', 'hã', 'yes'], ['চাঁদ', 'chãd', 'moon']]},
  {k: 'stress', t: 'Rhythm: stress the first syllable', how: 'Hit the first syllable and keep the rest flat. Yes/no questions rise at the end. Copy the rhythm of the audio, not just the sounds.',
    ex: [['কেমন আছেন?', 'kemon achhen?', 'How are you?'], ['আপনি কি চা খাবেন?', 'apni ki cha khaben?', 'Will you have tea?']]}
];

R.roman = el => {
  el.innerHTML = `<div class="lm-head"><h2>How to read romanized Bangla</h2><p>For the 30 days you learn Bangla by ear and in English letters. This page is the key: one spelling scheme, used by the game, Didi and every list in the app. Play each example and say it out loud.</p></div>
  <div class="lm-card lm-rules"><b>Three rules to remember</b><ol><li><b>o</b> is the round "aw" sound, <b>a</b> is "ah".</li><li>An <b>h</b> after a letter means a puff of air: bh, kh, th.</li><li>A <b>capital</b> T, D or R means the tongue curls back. Capitals mean nothing else.</li></ol></div>
  <div class="lm-sounds">${ROMAN_GUIDE.map(g => `<div class="lm-card lm-sound"><h3>${esc(g.t)}</h3><p>${esc(g.how)}</p><div class="lm-mp">${g.ex.map(mpi).join('')}</div></div>`).join('')}</div>
  <section class="lm-group lm-key"><h3>The whole key at a glance</h3>
  <table class="lm-table lm-stack"><thead><tr><th>Sound</th><th>Written</th><th>Example</th>${showScript() ? '<th>Script</th>' : ''}</tr></thead><tbody>
  ${ROMAN.map(r => `<tr><td data-l="Sound">${esc(r[0])}</td><td data-l="Written"><b class="lm-ro">${esc(r[2])}</b></td><td data-l="Example">${esc(r[3])}</td>${showScript() ? `<td data-l="Script"><span class="lm-bn" style="font-size:20px">${esc(r[1])}</span></td>` : ''}</tr>`).join('')}
  </tbody></table></section>`;
};

/* ---------- v2: lessons ---------- */
function lessons() { return Array.isArray(W.LESSONS) ? W.LESSONS : []; }
function lessonLevel(l) { const ep = (W.EPISODES || [])[(l.day || 1) - 1]; if (ep && ep.level != null) return ep.level; const L = LEVELS.find(x => l.day >= x.days[0] && l.day <= x.days[1]); return L ? L.lv : 0; }
function lessonStatus(day) {
  const p = progress() || {}; const done = new Set(p.episodesDone || []); const cur = p.day || 1;
  return done.has(day) ? 'done' : day === cur ? 'today' : day < cur ? 'open' : 'later';
}
function vocabItems(ids) {
  return (ids || []).map(id => {
    if (id && typeof id === 'object') return id;
    let it = itemById(id);
    if (!it) (W.EPISODES || []).some(ep => (ep.items || []).some(x => x.id === id && (it = x)));
    if (!it) it = (W.WORDS || []).find(w => w.id === id);
    return it;
  }).filter(Boolean);
}
const WHO = {you: 'You', didi: 'Didi', rahim: 'Rahim', rina: 'Rina', khala: 'Khala', shafiq: 'Shafiq', tuhin: 'Tuhin', nusrat: 'Nusrat', babul: 'Babul', tourist: 'Tourist', dadu: 'Dadu'};
const exLine = x => x ? `<div class="lm-exl">${tri(x.bn, x.ro, x.en, 'm')}${x.bn ? speak(clean(x.bn), {ro: roC(x.ro)}) : ''}</div>` : '';
function renderCard(c) {
  if (!c || !c.type) return '';
  if (c.type === 'culture') return cultureCard(c);
  const T = {intro: 'Why it matters', vocab: 'Words', grammar: 'Grammar', compare: 'Compare', dialogue: 'Dialogue', tip: 'Tip', try: 'Your turn'}[c.type] || c.type;
  let b = '';
  if (c.type === 'intro' || c.type === 'tip') b = `<p>${prose(c.text)}</p>`;
  else if (c.type === 'vocab') b = `<div class="lm-vgrid">${vocabItems(c.items).map(it => exLine(it)).join('')}</div>`;
  else if (c.type === 'grammar') b = `${c.text ? `<p>${prose(c.text)}</p>` : ''}${c.pattern ? `<div class="lm-pat">${esc(c.pattern)}</div>` : ''}${(c.examples || []).map(exLine).join('')}`;
  else if (c.type === 'compare') b = `${c.text ? `<p>${prose(c.text)}</p>` : ''}<div class="lm-cmp">${(c.rows || []).map(r => `<div class="lm-cmpr"><div>${exLine(r.a)}</div><div>${exLine(r.b)}</div>${r.note ? `<div class="lm-cmpn">${prose(r.note)}</div>` : ''}</div>`).join('')}</div>`;
  else if (c.type === 'dialogue') b = `<div class="lm-dlg">${(c.lines || []).map(l => `<div class="lm-dl${l.who === 'you' ? ' me' : ''}"><span class="lm-who">${esc(WHO[l.who] || cap(l.who || ''))}</span>${exLine(l)}</div>`).join('')}</div>`;
  else if (c.type === 'try') b = `<p>${prose(c.prompt)}</p><details class="lm-ans"><summary>Show the answer</summary>${exLine(c.answer)}</details>`;
  else b = c.text ? `<p>${prose(c.text)}</p>` : '';
  return `<div class="lm-lc lm-lc-${esc(c.type)}"><div class="lm-lct">${esc(c.title && c.type !== 'grammar' && c.type !== 'compare' ? c.title : T)}</div>${(c.type === 'grammar' || c.type === 'compare') && c.title ? `<h4>${esc(c.title)}</h4>` : ''}${b}</div>`;
}

/* small SVG motifs (no emoji) */
const MOTIF = {
  rosette: '<svg viewBox="0 0 32 32" aria-hidden="true">' + [0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => `<ellipse cx="16" cy="7.5" rx="3.6" ry="6.2" fill="${i % 2 ? '#2F6F5E' : '#C9506A'}" stroke="#2B2421" stroke-width="1.2" transform="rotate(${a} 16 16)"/>`).join('') + '<circle cx="16" cy="16" r="4.6" fill="#E8A33D" stroke="#2B2421" stroke-width="1.4"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z" fill="currentColor"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  open: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6c3-1 6-1 9 1v12c-3-2-6-2-9-1zM21 6c-3-1-6-1-9 1v12c3-2 6-2 9-1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
const STATUS = {
  done: ['Done', MOTIF.check], today: ['Today', MOTIF.star], tomorrow: ['Tomorrow', MOTIF.clock], open: ['Open', MOTIF.open], later: ['Coming up', MOTIF.clock]
};
/* make an Art SVG fill its box (crop rather than letterbox) */
const svgFit = (svg, mode) => String(svg || '').replace(/<svg\b(?![^>]*preserveAspectRatio)/, `<svg preserveAspectRatio="${mode || 'xMidYMid slice'}"`);
function firstVocab(l) {
  const v = (l.cards || []).find(c => c.type === 'vocab' && c.items && c.items.length);
  const it = v ? vocabItems(v.items)[0] : null;
  if (it) return it;
  const ep = (W.EPISODES || [])[(l.day || 1) - 1];
  return (ep && ep.items && ep.items[0]) || {en: l.title || 'talk'};
}
function lessonThumb(l) {
  try { if (W.Art && typeof W.Art.lessonThumb === 'function') { const s = W.Art.lessonThumb(l.day); if (s) return svgFit(s); } } catch (e) {}
  return svgFit(sceneSvg(firstVocab(l)));
}
function lessonBanner(l) {
  try { if (W.Art && typeof W.Art.lessonCard === 'function') { const s = W.Art.lessonCard(l.day); if (s) return svgFit(s); } } catch (e) {}
  return svgFit(sceneSvg(firstVocab(l)));
}
let jumpLesson = null; /* set by other sections to open a lesson directly */

/* 'culture' lesson card: {type:'culture', title, text, sources:[{name,url}]} */
function cultureCard(c, day) {
  const src = (c.sources || []).filter(x => x && (x.name || x.url)).map(x => {
    const u = String(x.url || ''); const name = esc(x.name || u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]);
    return /^https?:\/\//i.test(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${name}<span class="lm-vh"> (opens in a new tab)</span></a>` : name;
  });
  return `<aside class="lm-lc lm-lc-culture" aria-label="Culture fun fact"><div class="lm-cbadge">${MOTIF.rosette}<span>Culture${day ? ` · Day ${day}` : ''}</span></div>
    ${c.title ? `<h4>${esc(c.title)}</h4>` : ''}${c.text ? `<p>${prose(c.text)}</p>` : ''}
    ${src.length ? `<p class="lm-src">${src.length > 1 ? 'Sources' : 'Source'}: ${src.join(', ')}</p>` : ''}</aside>`;
}

R.lessons = (el, st) => {
  const L = lessons();
  const p = progress() || {}; const cur = p.day || 1;
  if (!L.length) { el.innerHTML = `<div class="lm-head"><h2>Lessons</h2><p>Each day starts with a short lesson: a few words, one grammar point and a mini-dialogue.</p></div><div class="lm-card lm-empty">The lessons are still loading.</div>`; return; }
  const jumped = !!jumpLesson;
  if (jumpLesson) { st.view = jumpLesson; jumpLesson = null; }
  const done = new Set(p.episodesDone || []);
  const statusOf = d => { const s = lessonStatus(d); return s === 'today' && p.doneToday ? 'tomorrow' : s; };
  const pill = s => `<span class="lm-lst lm-s-${s}">${STATUS[s][1]}<span>${STATUS[s][0]}</span></span>`;
  const bar = (n, of, cls) => `<span class="lm-pbar${cls ? ' ' + cls : ''}" role="img" aria-label="${n} of ${of} done"><i style="width:${of ? Math.round(n / of * 100) : 0}%"></i></span>`;
  const lvOf = Lv => L.filter(l => lessonLevel(l) === Lv.lv);
  const total = L.length, nDone = L.filter(l => done.has(l.day)).length;
  const next = L.find(l => l.day === cur) || null;

  const cardHtml = l => {
    const s = statusOf(l.day); const g = (l.cards || []).find(c => c.type === 'grammar');
    return `<button type="button" class="lm-lcard lm-c-${s}" data-day="${l.day}" aria-label="Day ${l.day}: ${esc(l.title || '')}. ${STATUS[s][0]}">
      <span class="lm-thumb" aria-hidden="true">${lessonThumb(l)}${pill(s)}</span>
      <span class="lm-lcb"><span class="lm-ldn">Day ${l.day}${l.minutes ? ` · ${l.minutes} min` : ''}</span>
      <span class="lm-lt">${esc(l.title || '')}</span>
      ${g && g.title ? `<span class="lm-lg">${esc(g.title)}</span>` : ''}</span></button>`;
  };

  const drawList = () => {
    el.innerHTML = `<div class="lm-head"><h2>Lessons</h2><p>Every day of the challenge starts with a short lesson: the day's words, one small grammar point and a mini-dialogue. Tap any lesson to read it again, or peek ahead.</p></div>
    <div class="lm-card lm-lprog">
      <div class="lm-lpt"><span class="lm-big">${nDone}</span><span>of ${total} lessons done</span></div>
      ${bar(nDone, total, 'lm-pbar-big')}
      <div class="lm-lvbars">${LEVELS.map(Lv => { const ls = lvOf(Lv); if (!ls.length) return ''; const n = ls.filter(l => done.has(l.day)).length;
        return `<button type="button" class="lm-lvb" data-jump="${Lv.lv}"><span class="lm-lvbn">Level ${Lv.lv + 1}</span>${bar(n, ls.length)}<span class="lm-lvbc">${n}/${ls.length}</span></button>`; }).join('')}</div>
      ${next ? `<button type="button" class="lm-go" data-day="${next.day}">${p.doneToday ? 'Peek at tomorrow' : 'Today'}: Day ${next.day} · ${esc(next.title || '')}${MOTIF.next}</button>` : `<p class="lm-alldone">All ${total} lessons done. Re-read any of them below.</p>`}
    </div>
    ${LEVELS.map(Lv => { const ls = lvOf(Lv); if (!ls.length) return ''; const n = ls.filter(l => done.has(l.day)).length;
      return `<section class="lm-lsec lm-lsec${Lv.lv}" id="lm-lv-${Lv.lv}" aria-labelledby="lm-lvh-${Lv.lv}">
        <div class="lm-lsh"><h3 id="lm-lvh-${Lv.lv}">${esc(Lv.name)}</h3><span class="lm-when">Days ${Lv.days[0]}–${Lv.days[1]}</span></div>
        <p class="lm-cando"><b>You'll be able to:</b> ${esc(Lv.goal)}</p>
        <div class="lm-lsp">${bar(n, ls.length)}<span>${n} of ${ls.length} done</span></div>
        <div class="lm-lgrid">${ls.map(cardHtml).join('')}</div></section>`; }).join('')}`;
  };

  const drawDetail = day => {
    const i = L.findIndex(x => x.day === day); const l = L[i];
    if (!l) { st.view = null; return drawList(); }
    const s = statusOf(l.day); const lv = LEVELS.find(x => x.lv === lessonLevel(l));
    const prev = L[i - 1], nx = L[i + 1];
    const navBtn = (x, dir) => x ? `<button type="button" class="lm-nb lm-nb-${dir}" data-day="${x.day}">${dir === 'prev' ? MOTIF.back : ''}<span><small>Day ${x.day}</small>${esc(x.title || '')}</span>${dir === 'next' ? MOTIF.next : ''}</button>` : '<span></span>';
    el.innerHTML = `<article class="lm-ld lm-c-${s}">
      <div class="lm-ldbar"><button type="button" class="lm-back">${MOTIF.back}<span>All lessons</span></button>${pill(s)}</div>
      <div class="lm-banner" aria-hidden="true">${lessonBanner(l)}</div>
      <header class="lm-ldh"><div class="lm-ldn">Day ${l.day}${lv ? ` · Level ${lv.lv + 1}` : ''}${l.minutes ? ` · ${l.minutes} min` : ''}</div>
        <h2 tabindex="-1">${esc(l.title || '')}</h2>${l.goal ? `<p class="lm-goal">${esc(l.goal)}</p>` : ''}
        ${s === 'later' ? `<p class="lm-prev">Preview: this is the Day ${l.day} lesson. Read ahead if you like; it starts properly in the Daily Game on that day.</p>` : ''}
        ${s === 'today' ? `<button type="button" class="lm-go lm-go-sm" data-app-go="game">Do today's lesson in the Daily Game${MOTIF.next}</button>` : ''}</header>
      <div class="lm-cards">${(l.cards || []).map(renderCard).join('')}</div>
      <nav class="lm-ldnav" aria-label="Other lessons">${navBtn(prev, 'prev')}${navBtn(nx, 'next')}</nav>
      <button type="button" class="lm-back lm-back2">${MOTIF.back}<span>All lessons</span></button>
    </article>`;
  };

  const top = () => { const r = el.closest('.lm') || el; try { const y = r.getBoundingClientRect().top + W.scrollY; if (W.scrollY > y) W.scrollTo({top: y, behavior: 'auto'}); } catch (e) {} };
  const draw = (focus) => {
    if (st.view) {
      drawDetail(st.view);
      if (focus) { top(); const h = el.querySelector('.lm-ldh h2'); if (h) h.focus({preventScroll: true}); }
    } else {
      drawList();
      if (focus) { const c = el.querySelector(`.lm-lcard[data-day="${focus}"]`); if (c) { c.focus({preventScroll: true}); try { c.scrollIntoView({block: 'center'}); } catch (e) {} } }
    }
  };
  el.addEventListener('click', e => {
    if (e.target.closest('a,input,summary,details,[data-say],[data-lm-say]')) return;
    const go = e.target.closest('[data-app-go]'); if (go) { try { W.App && W.App.go && W.App.go(go.dataset.appGo); } catch (err) {} return; }
    const j = e.target.closest('[data-jump]'); if (j) { const sec = el.querySelector('#lm-lv-' + j.dataset.jump); if (sec) { sec.scrollIntoView({block: 'start', behavior: 'smooth'}); const c = sec.querySelector('.lm-lcard'); if (c) c.focus({preventScroll: true}); } return; }
    if (e.target.closest('.lm-back')) { const from = st.view; st.view = null; draw(from || true); return; }
    const c = e.target.closest('.lm-lcard,.lm-go[data-day],.lm-nb'); if (c) { st.view = +c.dataset.day; draw(true); }
  });
  el.addEventListener('keydown', e => { if (e.key === 'Escape' && st.view) { const from = st.view; st.view = null; draw(from); } });
  draw(jumped);
};

R.grammar = el => {
  const L = lessons();
  const rows = [];
  L.forEach(l => (l.cards || []).forEach(c => { if (c.type === 'grammar' || c.type === 'compare') rows.push({day: l.day, lv: lessonLevel(l), c}); }));
  el.innerHTML = `<div class="lm-head"><h2>Grammar cheat sheet</h2><p>Every grammar point from the lessons, in the order you meet them. Bangla grammar is friendly: no gender, no "the", the verb goes last, and "is" usually disappears.</p></div>
  ${rows.length ? LEVELS.map(Lv => { const rs = rows.filter(r => r.lv === Lv.lv); if (!rs.length) return '';
    return `<section class="lm-group"><h3>${esc(Lv.name)}</h3><div class="lm-gs">${rs.map(r => `<div class="lm-card lm-gc"><span class="lm-ldn">Day ${r.day}</span>${renderCard(r.c)}</div>`).join('')}</div></section>`; }).join('')
  : `<div class="lm-card lm-empty">The grammar points appear here once the lessons have loaded.</div>`}`;
};

R.settings = el => {
  el.innerHTML = `<div class="lm-head"><h2>Settings</h2><p>Voice, speed and your saved progress.</p></div><div id="lm-set"></div>`;
  const box = el.querySelector('#lm-set');
  if (W.App && typeof W.App.renderSettings === 'function') { try { W.App.renderSettings(box); return; } catch (e) {} }
  box.innerHTML = `<div class="lm-card lm-empty">Settings are loading.</div>`;
};

/* ---------- mount ---------- */
function injectCss() {
  if (document.getElementById('lm-css')) return;
  const s = document.createElement('style'); s.id = 'lm-css'; s.textContent = CSS; document.head.appendChild(s);
}

const Learn = {
  sections: SECTIONS.map(s => s[0]),
  mount(el) {
    injectCss();
    const state = {};
    let cur = store('lm-section');
    if (!SECTIONS.some(s => s[0] === cur)) cur = 'lessons';
    el.innerHTML = `<div class="lm"><nav class="lm-nav" aria-label="Learn More sections"><div class="lm-pills" role="tablist">${SECTIONS.map(s => `<button type="button" role="tab" class="lm-pill" data-s="${s[0]}" aria-selected="false">${esc(s[1])}</button>`).join('')}</div></nav><div class="lm-body"></div></div>`;
    const root = el.querySelector('.lm'), body = root.querySelector('.lm-body'), pills = root.querySelector('.lm-pills');
    const show = (id, scroll) => {
      cur = id; store('lm-section', id);
      pills.querySelectorAll('.lm-pill').forEach(b => b.setAttribute('aria-selected', String(b.dataset.s === id)));
      const fresh = bodyRef.cloneNode(false); bodyRef.replaceWith(fresh); bodyRef = fresh;
      state[id] = state[id] || {};
      try { R[id](fresh, state[id]); } catch (e) { fresh.innerHTML = `<div class="lm-empty">This section couldn't load.</div>`; console.error(e); }
      const btn = pills.querySelector(`[data-s="${id}"]`);
      if (btn && scroll) { try { btn.scrollIntoView({block: 'nearest', inline: 'center', behavior: 'smooth'}); } catch (e) {} }
    };
    let bodyRef = body;
    pills.addEventListener('click', e => { const b = e.target.closest('.lm-pill'); if (b) show(b.dataset.s, true); });
    pills.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const i = SECTIONS.findIndex(s => s[0] === cur), n = SECTIONS[(i + (e.key === 'ArrowRight' ? 1 : -1) + SECTIONS.length) % SECTIONS.length][0];
      show(n, true); pills.querySelector(`[data-s="${n}"]`).focus(); e.preventDefault();
    });
    // own speaker buttons (used only when App.speakerBtn is missing)
    root.addEventListener('click', e => { const b = e.target.closest('[data-lm-say]'); if (b) { e.stopPropagation(); say(b.dataset.lmSay, {slow: !!b.dataset.lmSlow}); } });
    const ns = () => root.classList.toggle('lm-ns', !showScript());
    ns();
    let t = 0; const redraw = () => { clearTimeout(t); t = setTimeout(() => { ns(); if (root.isConnected && cur !== 'settings') show(cur, false); }, 60); };
    document.addEventListener('app:settings', redraw);
    document.addEventListener('app:progress', () => { if (['lessons', 'path', 'mine'].includes(cur)) redraw(); else ns(); });
    show(cur, true);
    Learn._show = id => show(id, true);
    Learn.refresh = () => show(cur, false);
  },
  show(id) { if (Learn._show) Learn._show(id); }
};
W.Learn = Learn;
})();
