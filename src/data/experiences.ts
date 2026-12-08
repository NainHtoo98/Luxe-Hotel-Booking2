export type ExperienceId = 'dining' | 'spa' | 'pool' | 'chauffeur' | 'butler';

export interface LuxuryExperience {
  id: ExperienceId;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  hours: string;
  location: string;
  packages: { label: string; priceNote: string }[];
  highlights: string[];
}

export const LUXURY_EXPERIENCES: Record<ExperienceId, LuxuryExperience> = {
  dining: {
    id: 'dining',
    title: 'Michelin Star အဆင့်မြင့် စားသောက်ခန်း',
    subtitle: 'L’Atelier Luxe — Michelin ကြယ် ၂ ပွင့်ရ အထူး စားသောက်ခန်းမ',
    description:
      'အမှုဆောင် စားဖိုမှူးကြီး Laurent Dubois ဦးဆောင်ဖန်တီးထားသော မမေ့နိုင်ဖွယ် ဟင်းလျာအနုပညာခရီးစဉ်ကို ခံစားလိုက်ပါ။ ရာသီအလိုက် လတ်ဆတ်သော ကယ်လီဖိုးနီးယား ကမ်းရိုးတန်း ပါဝင်ပစ္စည်းများကို ဝိုင်အမျိုးပေါင်း ၁,၄၀၀ ကျော်စုစည်းထားသည့် ကျွန်ုပ်တို့၏ ဝိုင်သိုလှောင်ခန်းမှ ရှားပါးဝိုင်များနှင့် တွဲဖက်တည်ခင်းပေးပါသည်။',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=1200',
    hours: 'ညစာ — နေ့စဉ် ညနေ ၅:၃၀ မှ ည ၁၁:၀၀ အထိ',
    location: 'Mezzanine Terrace၊ ပင်မ အဆောင်ကြီး',
    packages: [
      { label: 'စားဖိုမှူးကြီး၏ အထူး ဟင်းလျာ ၇ မျိုး (Chef Tasting Menu)', priceNote: 'ဧည့်သည် ၁ ဦး $245' },
      { label: 'အထူး ဟင်းလျာ ၉ မျိုးနှင့် ဝိုင်တွဲဖက်မှု (Sommelier Pairing)', priceNote: 'ဧည့်သည် ၁ ဦး $390' },
      { label: 'သီးသန့် ဧည့်ခန်းမ စားပွဲ (Private Dining Salon)', priceNote: 'ဧည့်သည် ၁ ဦး $550' }
    ],
    highlights: [
      'ဝတ်စားဆင်ယင်မှု — Smart Formal / ညနေခင်း ဝတ်စုံ',
      'သီးသန့် ဝိုင်ပညာရှင် (Sommelier) ၏ ဝိုင်တွဲဖက် ဝန်ဆောင်မှု ရရှိနိုင်ပါသည်',
      'အထူး အစားအသောက်နှင့် သက်သတ်လွတ် (Vegan) မီနူးများ စီစဉ်ပေးနိုင်ပါသည်'
    ]
  },
  spa: {
    id: 'spa',
    title: 'Luxe Spa နှင့် ကျန်းမာရေး အပန်းဖြေစခန်း',
    subtitle: 'Holistic Sanctuary — အပန်းဖြေကုထုံးနှင့် ရေနွေးစိမ်ခန်းများ',
    description:
      'ကျွန်ုပ်တို့၏ တိတ်ဆိတ်အေးချမ်းသော စကျင်ကျောက် Spa ခန်းမတွင် ကိုယ်စိတ်နှစ်ပါး ဟန်ချက်ညီမှုကို ပြန်လည်ဖြည့်တင်းလိုက်ပါ။ အထူးဖော်စပ်ထားသော မွှေးရနံ့ဆီ နှိပ်နယ်ကုထုံးများ၊ 24K ရွှေမျက်နှာပေါင်းတင်ခြင်း၊ ယူကလစ် ရေနွေးငွေ့ခန်းနှင့် သီးသန့် ရေကူးကန်ငယ်များကို ခံစားနိုင်ပါသည်။',
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&q=80&w=1200',
    hours: 'နေ့စဉ် နံနက် ၈:၀၀ မှ ည ၉:၀၀ အထိ',
    location: 'Garden Wing၊ အထပ် B1',
    packages: [
      { label: 'မိနစ် ၉၀ အထူး နှိပ်နယ်ကုထုံး (Royal Bespoke Massage)', priceNote: 'ဧည့်သည် ၁ ဦး $280' },
      { label: '24K ရွှေမျက်နှာအလှပြုပြင်မှု (Gold Radiance Facial)', priceNote: 'ဧည့်သည် ၁ ဦး $340' },
      { label: 'စုံတွဲ နေ့တစ်ဝက် အထူးအပန်းဖြေခန်း (Couples Sanctuary)', priceNote: 'စုံတွဲ ၁ တွဲ $690' }
    ],
    highlights: [
      'Thermal Bath နှင့် Sauna ခန်းမများ အခမဲ့ အသုံးပြုခွင့်',
      'သဘာဝ အော်ဂဲနစ်နှင့် La Mer အသားအရေ ထိန်းသိမ်းရေး ပစ္စည်းများ',
      'စုံတွဲများအတွက် သီးသန့် ကုသခန်းမငယ်များ'
    ]
  },
  pool: {
    id: 'pool',
    title: 'ခေါင်မိုးထပ် Infinity ရေကူးကန်',
    subtitle: 'Skyline Oasis — မြို့ပြရှုခင်းနှင့် သီးသန့် အနားယူခန်းငယ်များ',
    description:
      'Beverly Hills အထက် အမြင့်ဆုံးနေရာတွင် တည်ရှိသော အပူပေး ဆားရေသန့် Infinity ရေကူးကန်မှ နေဝင်ချိန်မြင်ကွင်းများကို အတားအဆီးမရှိ ကြည့်ရှုခံစားရင်း ရေကူးကန်ဘေး ကော့တေးဘားနှင့် ဇိမ်ခံ Cabana များတွင် အနားယူနိုင်ပါသည်။',
    image: 'https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?auto=format&fit=crop&q=80&w=1200',
    hours: 'နေ့စဉ် နံနက် ၇:၀၀ မှ ည ၁၀:၀၀ အထိ',
    location: '၁၄ ထပ်မြောက် Sky Deck',
    packages: [
      { label: 'နေ့တစ်ဝက် သီးသန့် Cabana နှင့် ရှန်ပိန်ဝန်ဆောင်မှု', priceNote: 'Cabana ၁ ခု $350' },
      { label: 'တစ်နေကုန် နေဝင်ချိန် VIP Cabana အပန်းဖြေမှု', priceNote: 'Cabana ၁ ခု $600' },
      { label: 'နေထွက်ချိန် ရေကူးကန်ဘေး ကျန်းမာရေး နံနက်စာ', priceNote: 'ဧည့်သည် ၁ ဦး $95' }
    ],
    highlights: [
      'အပူချိန်ထိန်း ဆားရေသန့် Infinity Edge ရေကူးကန်',
      'သီးသန့် Cabana ဝန်ထမ်းနှင့် အအေးပေးထားသော မျက်နှာသုတ်ပဝါများ',
      'အထူးဖျော်စပ် ကော့တေးများနှင့် ပင်လယ်စာ Crudo ဘား'
    ]
  },
  chauffeur: {
    id: 'chauffeur',
    title: 'ကိုယ်ပိုင်ယာဉ်မောင်းနှင့် လေဆိပ်အကြိုအပို့',
    subtitle: 'Bespoke Fleet — Rolls-Royce နှင့် Mercedes-Maybach အထူးယာဉ်တန်း',
    description:
      'သက်သောင့်သက်သာ အဆင့်အတန်းမြင့်စွာ ခရီးစဉ်တိုင်းကို စတင်လိုက်ပါ။ ဝတ်စုံပြည့် ကိုယ်ပိုင်ယာဉ်မောင်းများက လေဆိပ်မှ ဟိုတယ်ဧည့်ခန်းမအထိ ချောမွေ့စွာ ကြိုပို့ပေးခြင်းနှင့် Los Angeles မြို့တွင်း သီးသန့်ခရီးစဉ်များကို စီစဉ်ပေးပါသည်။',
    image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=1200',
    hours: '၂၄ နာရီ / ၇ ရက်ပတ်လုံး အချိန်မရွေး ခေါ်ယူနိုင်ပါသည်',
    location: 'သီးသန့် Porte-Cochère ဟိုတယ်အဝင်ခန်းမ',
    packages: [
      { label: 'LAX သီးသန့် လေဆိပ် အကြို/အပို့ ဝန်ဆောင်မှု', priceNote: 'တစ်ကြောင်း $260' },
      { label: 'Rolls-Royce Ghost နာရီအလိုက် ငှားရမ်းမှု (၄ နာရီ)', priceNote: '၄ နာရီ $750' },
      { label: 'Rodeo Drive နှင့် ကမ်းခြေ VIP မြို့တွင်းခရီးစဉ်', priceNote: '၁ ရက် $980' }
    ],
    highlights: [
      'လေယာဉ်ချိန် စောင့်ကြည့်ပေးခြင်းနှင့် VIP ကြိုဆိုဧည့်ခံမှု',
      'ကားအတွင်း အေးမြသော ရှန်ပိန်နှင့် High-Speed Wi-Fi အခမဲ့',
      'ခရီးဆောင်အိတ်များကို ဂရုတစိုက် သယ်ယူပို့ဆောင်ပေးခြင်း'
    ]
  },
  butler: {
    id: 'butler',
    title: '၂၄ နာရီ Concierge နှင့် ကိုယ်ပိုင်အကူဝန်ဆောင်မှု',
    subtitle: 'White-Glove Service — ကိုယ်ပိုင်စိတ်ကြိုက် ဝန်ဆောင်မှု',
    description:
      'အထူးပြပွဲများနှင့် သီးသန့် ရွက်လှေငှားရမ်းခြင်းမှစ၍ အခန်းတွင်း ပန်းအလှဆင်ခြင်းနှင့် အမှတ်တရ အံ့အားသင့်ဖွယ် အစီအစဉ်များအထိ ကျွန်ုပ်တို့၏ Les Clefs d’Or အသိအမှတ်ပြု Concierge နှင့် Butler အဖွဲ့က အသေးစိတ် ဖြည့်ဆည်းဆောင်ရွက်ပေးပါသည်။',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1200',
    hours: '၂၄ နာရီ / ၇ ရက်ပတ်လုံး ဝန်ဆောင်မှုပေးပါသည်',
    location: 'အခန်းတွင်းနှင့် Grand Lobby ဧည့်ကြိုကောင်တာ',
    packages: [
      { label: 'အခန်းတွင်း Romantic / အထိမ်းအမှတ် အလှဆင်မှု', priceNote: 'တစ်ကြိမ် $220' },
      { label: 'တည်းခိုစဉ်တစ်လျှောက် သီးသန့် ကိုယ်ပိုင် Butler ဝန်ဆောင်မှု', priceNote: 'Suite ဧည့်သည်များအတွက် အခမဲ့' },
      { label: 'Beverly Hills စိတ်ကြိုက် ခရီးစဉ် စီစဉ်ပေးမှု', priceNote: 'Concierge နှင့် ညှိနှိုင်းနှုန်းထား' }
    ],
    highlights: [
      'Les Clefs d’Or အသိအမှတ်ပြု ကျွမ်းကျင် Concierge အဖွဲ့',
      'ခရီးဆောင်အိတ် နေရာချပေးခြင်း၊ အဝတ်အစား မီးပူတိုက်နှင့် ဖိနပ်တိုက် ဝန်ဆောင်မှု',
      'သီးသန့် ရွက်လှေ၊ ရဟတ်ယာဉ်နှင့် VIP ပွဲများ စီစဉ်ပေးခြင်း'
    ]
  }
};
