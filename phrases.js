// Thai phrases data
//
// Public API (read-only): window.ThaiPhrases = { version, categories }
//   categories: { [key]: { name, icon, items: Item[] } }
//   Item:       { thai, english, pron, badge?, tip? }
//   badge values: "essential" | "useful" | "emergency"
(function (global) {
  'use strict';

  const CATEGORIES = {
  greetings: {
    name: "Greetings",
    icon: "👋",
    items: [
      { thai: "สวัสดี", english: "Hello / Goodbye", pron: "sa-wàt-dii krap/ka", badge: "essential", tip: "Works any time of day. Pair with a slight bow and palms together (the wai) for full effect." },
      { thai: "ขอบคุณ", english: "Thank you", pron: "khàwp-khun krap/ka", badge: "essential" },
      { thai: "ขอโทษ", english: "Excuse me / Sorry", pron: "khǎw-thôot krap/ka", badge: "useful", tip: 'Used both as "excuse me" (getting past someone) and "sorry" (apology).' },
      { thai: "ไม่เป็นไร", english: "No worries / You're welcome", pron: "mâi bpen rai", badge: "useful", tip: 'Literally "it doesn\'t matter." The most culturally Thai phrase — the spirit of not sweating small things.' },
      { thai: "สบายดีไหม", english: "How are you?", pron: "sà-baai dii mái krap/ka" },
      { thai: "สบายดี", english: "I'm fine", pron: "sà-baai dii krap/ka" },
      { thai: "ยินดีที่ได้รู้จัก", english: "Nice to meet you", pron: "yin-dii thîi dâi rúu-jàk" },
      { thai: "ใช่ / ไม่ใช่", english: "Yes / No (that's not right)", pron: "châi / mâi châi", badge: "essential" },
      { thai: "ได้ / ไม่ได้", english: "Can / Cannot", pron: "dâi / mâi dâi", badge: "essential" },
      { thai: "ลาก่อน", english: "Goodbye (casual)", pron: "laa gàwn", tip: 'Informal farewell. Thais also often just say "bye-bye" casually.' }
    ]
  },

  food: {
    name: "Food & Drinks",
    icon: "🍜",
    items: [
      { thai: "อร่อย", english: "Delicious!", pron: "à-ròi", badge: "essential", tip: "Say it enthusiastically after eating. Street vendors and cooks absolutely love hearing it." },
      { thai: "ไม่เผ็ด", english: "Not spicy", pron: "mâi phèt", badge: "essential" },
      { thai: "เผ็ดนิดหน่อย", english: "A little spicy", pron: "phèt nít nòi", badge: "useful" },
      { thai: "เผ็ดมาก", english: "Very spicy", pron: "phèt mâak" },
      { thai: "เอาอันนี้", english: "I'll have this one", pron: "ao an níi", badge: "essential", tip: "Just point at the dish and say this. Works everywhere." },
      { thai: "ขอเมนูหน่อย", english: "Can I have the menu?", pron: "khǎw may-nuu nàwy krap/ka" },
      { thai: "คิดเงิน", english: "Check / Bill, please", pron: "khít ngern krap/ka", badge: "essential" },
      { thai: "เอาน้ำเปล่า", english: "I want plain water", pron: "ao náam bplàao", badge: "useful" },
      { thai: "ไม่ใส่น้ำตาล", english: "No sugar", pron: "mâi sài nám-dtaan", tip: "Thai drinks are extremely sweet by default — iced tea, coffee, smoothies. Say this proactively." },
      { thai: "ไม่ใส่ผักชี", english: "No coriander / cilantro", pron: "mâi sài phàk-chii" },
      { thai: "กินเจ", english: "Vegetarian / Vegan", pron: "gin jay", tip: 'Look for yellow "เจ" flags at stalls. Means no meat and no dairy.' },
      { thai: "อิ่มแล้ว", english: "I'm full", pron: "ìm láew" },
      { thai: "อีกอัน", english: "One more (of this)", pron: "ìik an", badge: "useful", tip: "Point at your drink or dish and say this. Essential at markets." },
      { thai: "ไก่ / หมู / เนื้อ / ทะเล", english: "Chicken / Pork / Beef / Seafood", pron: "gài / mǔu / néua / thá-lay", badge: "useful" }
    ]
  },

  shopping: {
    name: "Shopping",
    icon: "🛍️",
    items: [
      { thai: "เท่าไหร่", english: "How much?", pron: "thâo-rài krap/ka", badge: "essential" },
      { thai: "แพงไป", english: "Too expensive", pron: "phaeng bpai", badge: "essential" },
      { thai: "ลดได้ไหม", english: "Can you reduce the price?", pron: "lót dâi mái krap/ka", badge: "essential", tip: "Always say with a smile. Counter at 60–70% of asking price. Works at markets, not malls." },
      { thai: "... บาทได้ไหม", english: "[price] baht, okay?", pron: "[price] bàat dâi mái krap/ka", badge: "useful", tip: '"Song roi baat dai mai?" = "200 baht, okay?"' },
      { thai: "ดูได้ไหม", english: "Can I look at it?", pron: "duu dâi mái krap/ka" },
      { thai: "ขอลองได้ไหม", english: "Can I try it on?", pron: "khǎw laawng dâi mái krap/ka" },
      { thai: "มีสีอื่นไหม", english: "Do you have other colours?", pron: "mii sǐi ùen mái krap/ka" },
      { thai: "เอาอันนี้", english: "I'll take this one", pron: "ao an níi" },
      { thai: "ไม่เอา", english: "No thanks / I don't want it", pron: "mâi ao", badge: "useful", tip: "Firm but polite way to decline pushy vendors. Smile and walk — it's part of the game." },
      { thai: "ราคาเดียวกัน", english: "Same price (for both)", pron: "raa-khaa diaw gan", tip: "Useful when buying multiples and wanting a bulk deal." }
    ]
  },

  transport: {
    name: "Transport",
    icon: "🚕",
    items: [
      { thai: "ไป ... ได้ไหม", english: "Can you go to [place]?", pron: "bpai ... dâi mái krap/ka", badge: "essential" },
      { thai: "เปิดมิเตอร์ด้วย", english: "Please use the meter", pron: "bpèrt mí-dtêr dûay", badge: "essential", tip: "Bangkok taxis are supposed to use meters. Always ask — if they refuse, find another cab." },
      { thai: "จอดตรงนี้", english: "Stop here", pron: "jàwt dtrong níi", badge: "essential" },
      { thai: "ซ้าย / ขวา / ตรงไป", english: "Left / Right / Straight ahead", pron: "sáai / khwǎa / dtrong bpai", badge: "useful" },
      { thai: "ใกล้ / ไกล", english: "Near / Far", pron: "glâi / glai", tip: "These sound almost identical — near is shorter and lower in tone. Context usually saves you." },
      { thai: "ห้องน้ำอยู่ที่ไหน", english: "Where is the bathroom?", pron: "hâwng náam yùu thîi nǎi", badge: "essential" },
      { thai: "... อยู่ที่ไหน", english: "Where is [place]?", pron: "[place] yùu thîi nǎi", badge: "essential" },
      { thai: "ช้าลงหน่อย", english: "Slow down a bit", pron: "cháa long nàwy", tip: "Very useful on motorbike taxis (moto sai) if the driver is feeling adventurous." },
      { thai: "สนามบินอยู่ที่ไหน", english: "Where is the airport?", pron: "sà-nǎam-bin yùu thîi nǎi" }
    ]
  },

  social: {
    name: "Social",
    icon: "💬",
    items: [
      { thai: "คุณชื่ออะไร", english: "What's your name?", pron: "khun chûe à-rai krap/ka" },
      { thai: "ผม/ฉันชื่อ ...", english: "My name is ...", pron: "phǒm/chǎn chûe ... (men/women)" },
      { thai: "มาจากไหน", english: "Where are you from?", pron: "maa jàak nǎi krap/ka" },
      { thai: "ไม่เป็นไร / ช่างมัน", english: "Never mind / Forget it", pron: "mâi bpen rai / châng man", tip: "Mai pen rai is warm and reassuring. Chang man is more casual/dismissive — read the room." },
      { thai: "สวย / หล่อ", english: "Beautiful / Handsome", pron: "sǔay / làaw", tip: "Thais love giving and receiving compliments. Call their food, temples, or city sway freely." },
      { thai: "สนุก", english: "Fun!", pron: "sà-nùk", tip: "Thais believe life should be sanuk (fun). Express it genuinely and they'll love you for it." },
      { thai: "เพื่อน", english: "Friend", pron: "phûean" },
      { thai: "พูดไทยได้นิดหน่อย", english: "I can speak a little Thai", pron: "phûut thai dâi nít nòi", badge: "useful", tip: "Say this and every Thai person's face lights up. Guaranteed laughs and a warm conversation starter." },
      { thai: "ขอถ่ายรูปด้วยได้ไหม", english: "Can I take a photo (with you)?", pron: "khǎw thàai rûup dûay dâi mái krap/ka", badge: "useful" },
      { thai: "เมาแล้ว", english: "I'm drunk already", pron: "mao láew", tip: "Useful context on Khao San Road. Say with a smile." }
    ]
  },

  practical: {
    name: "Practical",
    icon: "🔧",
    items: [
      { thai: "พูดอีกครั้งได้ไหม", english: "Can you say that again?", pron: "phûut ìik khráng dâi mái krap/ka", badge: "essential" },
      { thai: "ช้าลงหน่อยได้ไหม", english: "Can you speak more slowly?", pron: "cháa long nàwy dâi mái krap/ka", badge: "useful" },
      { thai: "ภาษาอังกฤษได้ไหม", english: "Do you speak English?", pron: "phaa-sǎa ang-grìt dâi mái krap/ka", badge: "essential" },
      { thai: "ไม่เข้าใจ", english: "I don't understand", pron: "mâi khâo jai", badge: "useful" },
      { thai: "เข้าใจแล้ว", english: "I understand now", pron: "khâo jai láew" },
      { thai: "มีไหม", english: "Do you have ...?", pron: "mii mái krap/ka", badge: "essential", tip: 'Say the item first, then "mii mái?" — e.g. "WiFi mii mái?" works perfectly.' },
      { thai: "WiFi รหัสคืออะไร", english: "What is the WiFi password?", pron: "WiFi rà-hàt khuue à-rai krap/ka", badge: "useful" },
      { thai: "โรงพยาบาลอยู่ที่ไหน", english: "Where is the hospital?", pron: "roong phá-yaa-baan yùu thîi nǎi" },
      { thai: "ร้อนมาก", english: "Very hot (weather)", pron: "ráwn mâak", tip: "Incredibly relatable in Bangkok. Thais will nod and sympathize instantly." },
      { thai: "ขอถุงด้วย", english: "Can I have a bag?", pron: "khǎw thǔng dûay krap/ka" },
      { thai: "เปิด / ปิด", english: "Open / Closed", pron: "bpèrt / bpìt" }
    ]
  },

  numbers: {
    name: "Numbers",
    icon: "🔢",
    items: [
      { thai: "หนึ่ง", english: "1", pron: "nùeng" },
      { thai: "สอง", english: "2", pron: "sǎwng" },
      { thai: "สาม", english: "3", pron: "sǎam" },
      { thai: "สี่", english: "4", pron: "sìi" },
      { thai: "ห้า", english: "5", pron: "hâa" },
      { thai: "หก", english: "6", pron: "hòk" },
      { thai: "เจ็ด", english: "7", pron: "jèt" },
      { thai: "แปด", english: "8", pron: "bpàet" },
      { thai: "เก้า", english: "9", pron: "gâo" },
      { thai: "สิบ", english: "10", pron: "sìp" },
      { thai: "ยี่สิบ", english: "20", pron: "yîi sìp" },
      { thai: "ร้อย", english: "100", pron: "ráwy" },
      { thai: "พัน", english: "1,000", pron: "phan" },
      { thai: "หมื่น", english: "10,000", pron: "mùen" },
      { thai: "นิดหน่อย", english: "A little bit", pron: "nít nòi", badge: "useful", tip: "Add to almost anything: phèt nít nòi (a little spicy), phaeng nít nòi (a little expensive)." }
    ]
  },

  emergency: {
    name: "Emergency",
    icon: "🆘",
    items: [
      { thai: "ช่วยด้วย!", english: "Help!", pron: "chûay dûay", badge: "emergency" },
      { thai: "โทรหาตำรวจ", english: "Call the police", pron: "thoo hǎa dtam-rùat", badge: "emergency" },
      { thai: "โทรรถพยาบาล", english: "Call an ambulance", pron: "thoo rót phá-yaa-baan", badge: "emergency" },
      { thai: "ฉันเจ็บ", english: "I'm hurt / I'm in pain", pron: "chǎn jèp", badge: "emergency" },
      { thai: "ฉันแพ้ ...", english: "I'm allergic to ...", pron: "chǎn pháe ...", badge: "useful" },
      { thai: "ยาแก้ปวด", english: "Painkiller", pron: "yaa gâe bpùat", badge: "useful" },
      { thai: "ไม่สบาย", english: "I'm not feeling well", pron: "mâi sà-baai", badge: "useful" },
      { thai: "ฉันถูกขโมย", english: "I've been robbed", pron: "chǎn thuuk kà-moi", badge: "emergency" },
      { thai: "สถานทูต", english: "Embassy", pron: "sà-thǎan-thûut" },
      { thai: "โรงพยาบาล", english: "Hospital", pron: "roong phá-yaa-baan" }
    ]
  }
  };

  // Recursively freeze the dataset so it stays read-only at runtime.
  function deepFreeze(obj) {
    Object.getOwnPropertyNames(obj).forEach(function (key) {
      const value = obj[key];
      if (value && typeof value === 'object') deepFreeze(value);
    });
    return Object.freeze(obj);
  }

  global.ThaiPhrases = Object.freeze({
    version: 1,
    categories: deepFreeze(CATEGORIES)
  });
})(typeof window !== 'undefined' ? window : this);
