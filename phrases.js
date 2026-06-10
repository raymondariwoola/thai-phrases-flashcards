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
        { thai: "ขอบคุณมาก", english: "Thank you very much", pron: "khàwp-khun mâak krap/ka", badge: "useful" },
        { thai: "ขอโทษ", english: "Excuse me / Sorry", pron: "khǎw-thôot krap/ka", badge: "useful", tip: 'Used both as "excuse me" (getting past someone) and "sorry" (apology).' },
        { thai: "ไม่เป็นไร", english: "No worries / You're welcome", pron: "mâi bpen rai", badge: "useful", tip: 'Literally "it doesn\'t matter." The most culturally Thai phrase — the spirit of not sweating small things.' },
        { thai: "สบายดีไหม", english: "How are you?", pron: "sà-baai dii mái krap/ka" },
        { thai: "สบายดี", english: "I'm fine", pron: "sà-baai dii krap/ka" },
        { thai: "ยินดีที่ได้รู้จัก", english: "Nice to meet you", pron: "yin-dii thîi dâi rúu-jàk" },
        { thai: "ยินดีต้อนรับ", english: "Welcome", pron: "yin-dii dtâwn-ráp" },
        { thai: "อรุณสวัสดิ์", english: "Good morning", pron: "à-run sà-wàt" },
        { thai: "สวัสดีตอนเย็น", english: "Good evening", pron: "sà-wàt-dii dtaawn yen" },
        { thai: "ราตรีสวัสดิ์", english: "Good night", pron: "raa-dtrii sà-wàt" },
        { thai: "ฝันดี", english: "Sweet dreams", pron: "fǎn dii" },
        { thai: "เจอกัน", english: "See you", pron: "jer-gan" },
        { thai: "แล้วเจอกันใหม่", english: "See you again", pron: "láew jer-gan mài" },
        { thai: "เดินทางปลอดภัย", english: "Have a safe trip", pron: "dern-thaang bplàwt-phai" },
        { thai: "ดูแลตัวเองด้วย", english: "Take care", pron: "duu-lae dtua-eeng dûay" },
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
        { thai: "แยกบิลได้ไหม", english: "Can we split the bill?", pron: "yâek bin dâi mái" },
        { thai: "เอาน้ำเปล่า", english: "I want plain water", pron: "ao náam bplàao", badge: "useful" },
        { thai: "ไม่ใส่น้ำแข็ง", english: "No ice", pron: "mâi sài nám-khǎeng" },
        { thai: "หวานน้อย", english: "Less sweet", pron: "wǎan náwy" },
        { thai: "ไม่ใส่น้ำตาล", english: "No sugar", pron: "mâi sài nám-dtaan", tip: "Thai drinks are often very sweet. Say this proactively." },
        { thai: "ไม่ใส่ผงชูรส", english: "No MSG", pron: "mâi sài phǒng-chuu-rót" },
        { thai: "ไม่ใส่น้ำปลา", english: "No fish sauce", pron: "mâi sài nám-bplaa" },
        { thai: "ไม่ใส่ผักชี", english: "No coriander / cilantro", pron: "mâi sài phàk-chii" },
        { thai: "กินเจ", english: "Vegetarian / Vegan", pron: "gin jay", tip: 'Look for yellow "เจ" flags at stalls. Means no meat and no dairy.' },
        { thai: "แพ้อาหารทะเล", english: "I'm allergic to seafood", pron: "pháe aa-hǎan thá-lay" },
        { thai: "ขอช้อนส้อม", english: "Can I have a spoon and fork?", pron: "khǎw cháawn sâawm" },
        { thai: "ขอตะเกียบ", english: "Can I have chopsticks?", pron: "khǎw dtà-gìap" },
        { thai: "ห่อกลับบ้าน", english: "Pack it to go", pron: "hàw glàp bâan" },
        { thai: "เติมน้ำได้ไหม", english: "Can I get a water refill?", pron: "dterm náam dâi mái" },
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
        { thai: "ลดได้ไหม", english: "Can you reduce the price?", pron: "lót dâi mái krap/ka", badge: "essential", tip: "Always say with a smile. Counter at 60–70% at markets." },
        { thai: "... บาทได้ไหม", english: "[price] baht, okay?", pron: "[price] bàat dâi mái krap/ka", badge: "useful" },
        { thai: "ลดอีกหน่อยได้ไหม", english: "Can you lower it a bit more?", pron: "lót ìik nàwy dâi mái" },
        { thai: "ดูได้ไหม", english: "Can I look at it?", pron: "duu dâi mái krap/ka" },
        { thai: "ขอลองได้ไหม", english: "Can I try it on?", pron: "khǎw laawng dâi mái krap/ka" },
        { thai: "มีไซส์ใหญ่ไหม", english: "Do you have a larger size?", pron: "mii sái yài mái" },
        { thai: "มีไซส์เล็กไหม", english: "Do you have a smaller size?", pron: "mii sái lék mái" },
        { thai: "มีสีอื่นไหม", english: "Do you have other colours?", pron: "mii sǐi ùen mái krap/ka" },
        { thai: "รับบัตรไหม", english: "Do you take cards?", pron: "ráp bàt mái" },
        { thai: "จ่ายเงินสดได้ไหม", english: "Can I pay cash?", pron: "jàai ngern sòt dâi mái" },
        { thai: "ขอใบเสร็จด้วย", english: "Can I have a receipt?", pron: "khǎw bai-sèt dûay" },
        { thai: "ของแท้ไหม", english: "Is this authentic?", pron: "khǎaw tháe mái" },
        { thai: "เอาชิ้นนี้", english: "I'll take this one", pron: "ao chín níi" },
        { thai: "เอาสองชิ้น", english: "I'll take two pieces", pron: "ao sǎwng chín" },
        { thai: "ห่อของขวัญได้ไหม", english: "Can you gift wrap this?", pron: "hàw khǎawng-khwǎn dâi mái" },
        { thai: "ยังไม่ตัดสินใจ", english: "I'm not decided yet", pron: "yang mâi dtàt-sǐn-jai" },
        { thai: "ไม่เอา", english: "No thanks / I don't want it", pron: "mâi ao", badge: "useful" },
        { thai: "ราคาเดียวกัน", english: "Same price (for both)", pron: "raa-khaa diaw gan", tip: "Useful when buying multiples and asking for a bulk deal." }
      ]
    },

    transport: {
      name: "Transport",
      icon: "🚕",
      items: [
        { thai: "ไป ... ได้ไหม", english: "Can you go to [place]?", pron: "bpai ... dâi mái krap/ka", badge: "essential" },
        { thai: "เปิดมิเตอร์ด้วย", english: "Please use the meter", pron: "bpèrt mí-dtêr dûay", badge: "essential", tip: "Bangkok taxis are supposed to use meters." },
        { thai: "เรียกแกร็บให้หน่อย", english: "Please call a Grab", pron: "rîak gràep hâi nàwy" },
        { thai: "จอดตรงนี้", english: "Stop here", pron: "jàwt dtrong níi", badge: "essential" },
        { thai: "ซ้าย / ขวา / ตรงไป", english: "Left / Right / Straight ahead", pron: "sáai / khwǎa / dtrong bpai", badge: "useful" },
        { thai: "กลับรถได้ไหม", english: "Can you make a U-turn?", pron: "glàp-rót dâi mái" },
        { thai: "รถติดมาก", english: "Traffic is very bad", pron: "rót dtìt mâak" },
        { thai: "ใช้เวลานานไหม", english: "Will it take long?", pron: "chái way-laa naan mái" },
        { thai: "สถานีรถไฟอยู่ที่ไหน", english: "Where is the train station?", pron: "sà-thǎa-nii rót-fai yùu thîi nǎi" },
        { thai: "ป้ายรถเมล์อยู่ที่ไหน", english: "Where is the bus stop?", pron: "bpâai rót-may yùu thîi nǎi" },
        { thai: "ตั๋วเที่ยวเดียว", english: "One-way ticket", pron: "dtǔa thîao diaw" },
        { thai: "ตั๋วไปกลับ", english: "Return ticket", pron: "dtǔa bpai-glàp" },
        { thai: "ขึ้นรถที่ไหน", english: "Where do I board?", pron: "khûen rót thîi nǎi" },
        { thai: "ลงรถที่ไหน", english: "Where do I get off?", pron: "long rót thîi nǎi" },
        { thai: "ใกล้ / ไกล", english: "Near / Far", pron: "glâi / glai" },
        { thai: "ห้องน้ำอยู่ที่ไหน", english: "Where is the bathroom?", pron: "hâwng náam yùu thîi nǎi", badge: "essential" },
        { thai: "... อยู่ที่ไหน", english: "Where is [place]?", pron: "[place] yùu thîi nǎi", badge: "essential" },
        { thai: "ช้าลงหน่อย", english: "Slow down a bit", pron: "cháa long nàwy" },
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
        { thai: "คุณอยู่ที่ไหน", english: "Where do you live?", pron: "khun yùu thîi nǎi" },
        { thai: "คุณอายุเท่าไหร่", english: "How old are you?", pron: "khun aa-yú thâo-rài" },
        { thai: "คุณแต่งงานหรือยัง", english: "Are you married?", pron: "khun dtàeng-ngaan rǔe yang" },
        { thai: "ไม่เป็นไร / ช่างมัน", english: "Never mind / Forget it", pron: "mâi bpen rai / châng man", tip: "Mai pen rai is warm and reassuring." },
        { thai: "สวย / หล่อ", english: "Beautiful / Handsome", pron: "sǔay / làaw" },
        { thai: "น่ารัก", english: "Cute", pron: "nâa-rák" },
        { thai: "สนุก", english: "Fun!", pron: "sà-nùk", tip: "Thais value sanuk (fun)." },
        { thai: "ดีใจที่เจอคุณ", english: "Glad to see you", pron: "dii-jai thîi jer khun" },
        { thai: "โชคดี", english: "Good luck", pron: "chôok dii" },
        { thai: "ยินดีด้วย", english: "Congratulations", pron: "yin-dii dûay" },
        { thai: "สุขสันต์วันเกิด", english: "Happy birthday", pron: "sùk-sǎn wan-gèrt" },
        { thai: "เพื่อน", english: "Friend", pron: "phûean" },
        { thai: "คุยกันสนุกมาก", english: "Talking with you is fun", pron: "khui gan sà-nùk mâak" },
        { thai: "พูดไทยได้นิดหน่อย", english: "I can speak a little Thai", pron: "phûut thai dâi nít nòi", badge: "useful" },
        { thai: "ขอถ่ายรูปด้วยได้ไหม", english: "Can I take a photo (with you)?", pron: "khǎw thàai rûup dûay dâi mái krap/ka", badge: "useful" },
        { thai: "ไว้เจอกันใหม่นะ", english: "See you again", pron: "wái jer-gan mài ná" },
        { thai: "เมาแล้ว", english: "I'm drunk already", pron: "mao láew", tip: "Useful context in nightlife areas." }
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
        { thai: "ช่วยเขียนให้หน่อย", english: "Can you write it down for me?", pron: "chûay khǐan hâi nàwy" },
        { thai: "ช่วยพูดเป็นภาษาไทยได้ไหม", english: "Can you say it in Thai?", pron: "chûay phûut bpen phaa-sǎa thai dâi mái" },
        { thai: "ช่วยแปลให้หน่อย", english: "Please translate for me", pron: "chûay bplae hâi nàwy" },
        { thai: "มีไหม", english: "Do you have ...?", pron: "mii mái krap/ka", badge: "essential" },
        { thai: "WiFi รหัสคืออะไร", english: "What is the WiFi password?", pron: "WiFi rà-hàt khuue à-rai krap/ka", badge: "useful" },
        { thai: "ปลั๊กไฟอยู่ที่ไหน", english: "Where is a power outlet?", pron: "bplàk-fai yùu thîi nǎi" },
        { thai: "ชาร์จโทรศัพท์ได้ไหม", english: "Can I charge my phone?", pron: "châat-thoo-rá-sàp dâi mái" },
        { thai: "ตอนนี้กี่โมง", english: "What time is it now?", pron: "dtaawn-níi gìi moong" },
        { thai: "วันนี้ / พรุ่งนี้", english: "Today / Tomorrow", pron: "wan-níi / phrûng-níi" },
        { thai: "รอแป๊บนึง", english: "Wait a moment", pron: "raaw bpáep nùeng" },
        { thai: "ผม/ฉันรีบ", english: "I'm in a hurry", pron: "phǒm/chǎn rîip" },
        { thai: "ช่วยหน่อย", english: "Please help", pron: "chûay nàwy", badge: "essential" },
        { thai: "โรงพยาบาลอยู่ที่ไหน", english: "Where is the hospital?", pron: "roong phá-yaa-baan yùu thîi nǎi" },
        { thai: "ร้อนมาก", english: "Very hot (weather)", pron: "ráwn mâak" },
        { thai: "ขอถุงด้วย", english: "Can I have a bag?", pron: "khǎw thǔng dûay krap/ka" },
        { thai: "เปิด / ปิด", english: "Open / Closed", pron: "bpèrt / bpìt" }
      ]
    },

    numbers: {
      name: "Numbers",
      icon: "🔢",
      items: [
        { thai: "ศูนย์", english: "0", pron: "sǔun" },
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
        { thai: "สิบเอ็ด", english: "11", pron: "sìp-èt" },
        { thai: "สิบสอง", english: "12", pron: "sìp-sǎwng" },
        { thai: "สิบสาม", english: "13", pron: "sìp-sǎam" },
        { thai: "สิบสี่", english: "14", pron: "sìp-sìi" },
        { thai: "สิบห้า", english: "15", pron: "sìp-hâa" },
        { thai: "สิบหก", english: "16", pron: "sìp-hòk" },
        { thai: "สิบเจ็ด", english: "17", pron: "sìp-jèt" },
        { thai: "สิบแปด", english: "18", pron: "sìp-bpàet" },
        { thai: "สิบเก้า", english: "19", pron: "sìp-gâo" },
        { thai: "ยี่สิบ", english: "20", pron: "yîi sìp" },
        { thai: "สามสิบ", english: "30", pron: "sǎam sìp" },
        { thai: "สี่สิบ", english: "40", pron: "sìi sìp" },
        { thai: "ห้าสิบ", english: "50", pron: "hâa sìp" },
        { thai: "ร้อย", english: "100", pron: "ráwy" },
        { thai: "พัน", english: "1,000", pron: "phan" },
        { thai: "หมื่น", english: "10,000", pron: "mùen" },
        { thai: "แสน", english: "100,000", pron: "sǎen" },
        { thai: "ล้าน", english: "1,000,000", pron: "láan" },
        { thai: "นิดหน่อย", english: "A little bit", pron: "nít nòi", badge: "useful", tip: "Add to almost anything: phèt nít nòi (a little spicy), phaeng nít nòi (a little expensive)." }
      ]
    },

    emergency: {
      name: "Emergency",
      icon: "🆘",
      items: [
        { thai: "ช่วยด้วย!", english: "Help!", pron: "chûay dûay", badge: "emergency" },
        { thai: "เกิดไฟไหม้", english: "There's a fire", pron: "gèrt fai-mâi", badge: "emergency" },
        { thai: "โทรหาตำรวจ", english: "Call the police", pron: "thoo hǎa dtam-rùat", badge: "emergency" },
        { thai: "สถานีตำรวจอยู่ที่ไหน", english: "Where is the police station?", pron: "sà-thǎa-nii dtam-rùat yùu thîi nǎi", badge: "emergency" },
        { thai: "โทรรถพยาบาล", english: "Call an ambulance", pron: "thoo rót phá-yaa-baan", badge: "emergency" },
        { thai: "เรียกหมอให้หน่อย", english: "Please call a doctor", pron: "rîak mǎaw hâi nàwy", badge: "emergency" },
        { thai: "ฉันเจ็บ", english: "I'm hurt / I'm in pain", pron: "chǎn jèp", badge: "emergency" },
        { thai: "ฉันหายใจไม่ออก", english: "I can't breathe", pron: "chǎn hǎai-jai mâi àawk", badge: "emergency" },
        { thai: "ฉันแพ้ ...", english: "I'm allergic to ...", pron: "chǎn pháe ...", badge: "useful" },
        { thai: "ยาแก้ปวด", english: "Painkiller", pron: "yaa gâe bpùat", badge: "useful" },
        { thai: "ฉันต้องการร้านขายยา", english: "I need a pharmacy", pron: "chǎn dtâwng-gaan ráan-khǎai-yaa", badge: "useful" },
        { thai: "ไม่สบาย", english: "I'm not feeling well", pron: "mâi sà-baai", badge: "useful" },
        { thai: "ฉันหลงทาง", english: "I'm lost", pron: "chǎn lǒng-thaang", badge: "emergency" },
        { thai: "ฉันถูกขโมย", english: "I've been robbed", pron: "chǎn thuuk kà-moi", badge: "emergency" },
        { thai: "ฉันทำพาสปอร์ตหาย", english: "I lost my passport", pron: "chǎn tham phâat-sà-bpàwt hǎai", badge: "emergency" },
        { thai: "ติดต่อครอบครัวให้หน่อย", english: "Please contact my family", pron: "dtìt-dtàw khrâawp-krua hâi nàwy", badge: "emergency" },
        { thai: "สถานทูต", english: "Embassy", pron: "sà-thǎan-thûut" },
        { thai: "โรงพยาบาล", english: "Hospital", pron: "roong phá-yaa-baan" }
      ]
    },

    accommodation: {
      name: "Hotels & Stay",
      icon: "🏨",
      items: [
        { thai: "จองห้องไว้แล้ว", english: "I already have a reservation", pron: "jaawng hâwng wái láew", badge: "essential" },
        { thai: "เช็คอินได้กี่โมง", english: "What time is check-in?", pron: "chék-in dâi gìi moong" },
        { thai: "เช็คเอาท์กี่โมง", english: "What time is check-out?", pron: "chék-aawt gìi moong" },
        { thai: "มีห้องว่างไหม", english: "Do you have a room available?", pron: "mii hâwng wâang mái", badge: "essential" },
        { thai: "ขอห้องคืนเดียว", english: "I need a room for one night", pron: "khǎw hâwng kheun diaw" },
        { thai: "ขอห้องเงียบๆ", english: "Can I have a quiet room?", pron: "khǎw hâwng ngîap-ngîap" },
        { thai: "ขอห้องชั้นสูง", english: "Can I have a high-floor room?", pron: "khǎw hâwng chán sǔung" },
        { thai: "ขอผ้าเช็ดตัวเพิ่ม", english: "Can I get extra towels?", pron: "khǎw phâa-chét-dtua phêrm" },
        { thai: "ขอหมอนเพิ่ม", english: "Can I get an extra pillow?", pron: "khǎw mǎawn phêrm" },
        { thai: "เครื่องปรับอากาศไม่เย็น", english: "The air conditioner is not cold", pron: "khrêuang bpràp-aa-gàat mâi yen" },
        { thai: "น้ำอุ่นไม่ทำงาน", english: "Hot water isn't working", pron: "náam ùn mâi tham-ngaan" },
        { thai: "คีย์การ์ดใช้ไม่ได้", english: "The key card doesn't work", pron: "khee-gaat chái mâi dâi" },
        { thai: "WiFi ช้า", english: "The WiFi is slow", pron: "WiFi cháa" },
        { thai: "ทำความสะอาดห้องได้ไหม", english: "Can you clean the room?", pron: "tham-khwaam-sà-àat hâwng dâi mái" },
        { thai: "เปลี่ยนห้องได้ไหม", english: "Can I change rooms?", pron: "bplìan hâwng dâi mái" },
        { thai: "ฝากกระเป๋าได้ไหม", english: "Can I leave my luggage here?", pron: "fàak grà-bpǎo dâi mái" },
        { thai: "เช็คเอาท์สายได้ไหม", english: "Can I do late check-out?", pron: "chék-aawt sǎai dâi mái" },
        { thai: "อาหารเช้ากี่โมง", english: "What time is breakfast?", pron: "aa-hǎan cháo gìi moong" }
      ]
    },

    flirting: {
      name: "Flirting",
      icon: "😉",
      items: [
        { thai: "คุณน่ารักมาก", english: "You're very cute", pron: "khun nâa-rák mâak", badge: "useful" },
        { thai: "คุณมีเสน่ห์มาก", english: "You're very charming", pron: "khun mii sà-nèh mâak" },
        { thai: "ยิ้มสวยมาก", english: "Your smile is beautiful", pron: "yím sǔay mâak" },
        { thai: "หล่อมาก", english: "You're very handsome", pron: "làaw mâak" },
        { thai: "ผม/ฉันชอบคุณ", english: "I like you", pron: "phǒm/chǎn châwp khun", badge: "useful" },
        { thai: "อยากรู้จักคุณมากขึ้น", english: "I'd like to know you better", pron: "yàak rúu-jàk khun mâak-khûen" },
        { thai: "ขอไลน์ได้ไหม", english: "Can I get your Line ID?", pron: "khǎw Line dâi mái", badge: "useful" },
        { thai: "มีแฟนหรือยัง", english: "Do you have a partner?", pron: "mii faen rǔe yang" },
        { thai: "โสดไหม", english: "Are you single?", pron: "sòht mái" },
        { thai: "คืนนี้ว่างไหม", english: "Are you free tonight?", pron: "kheun-níi wâang mái" },
        { thai: "ไปกินข้าวด้วยกันไหม", english: "Want to get food together?", pron: "bpai gin khâao dûay gan mái" },
        { thai: "ไปดื่มอะไรด้วยกันไหม", english: "Want to grab a drink together?", pron: "bpai dèum à-rai dûay gan mái" },
        { thai: "เต้นกับผม/ฉันได้ไหม", english: "Would you dance with me?", pron: "dtên gàp phǒm/chǎn dâi mái" },
        { thai: "คุยกับคุณแล้วมีความสุข", english: "Talking with you makes me happy", pron: "khui gàp khun láew mii khwaam-sùk" },
        { thai: "ผม/ฉันคิดถึงคุณ", english: "I miss you", pron: "phǒm/chǎn khít-thǔeng khun" },
        { thai: "ฝันดีนะ", english: "Sweet dreams", pron: "fǎn dii ná" },
        { thai: "พรุ่งนี้เจอกันไหม", english: "Shall we meet tomorrow?", pron: "phrûng-níi jer-gan mái" },
        { thai: "ขอกอดได้ไหม", english: "Can I hug you?", pron: "khǎw gàwt dâi mái" },
        { thai: "ขอจับมือได้ไหม", english: "Can I hold your hand?", pron: "khǎw jàp mue dâi mái" },
        { thai: "คุณทำให้ใจละลาย", english: "You make my heart melt", pron: "khun tham hâi jai lá-laai" }
      ]
    },

    nightlife: {
      name: "Nightlife",
      icon: "🍻",
      items: [
        { thai: "ชนแก้ว!", english: "Cheers!", pron: "chon gâew" },
        { thai: "เบียร์หนึ่งแก้ว", english: "One beer", pron: "bia nùeng gâew" },
        { thai: "ไม่ดื่มแอลกอฮอล์", english: "I don't drink alcohol", pron: "mâi dèum ae-là-gaaw" },
        { thai: "ขอน้ำเปล่า", english: "Just water for me", pron: "khǎw náam bplàao" },
        { thai: "เพลงนี้เพราะมาก", english: "This song is great", pron: "phleeng níi phráw mâak" },
        { thai: "เปิดเพลงช้าได้ไหม", english: "Can you play a slower song?", pron: "bpèrt phleeng cháa dâi mái" },
        { thai: "เสียงดังไปหน่อย", english: "It's a bit too loud", pron: "sǐang dang bpai nàwy" },
        { thai: "มีดนตรีสดไหม", english: "Is there live music?", pron: "mii don-dtrii sòt mái" },
        { thai: "เปิดโต๊ะไหม", english: "Do we need a table booking?", pron: "bpèrt dtó mái" },
        { thai: "ขอเมนูเครื่องดื่ม", english: "Can I see the drinks menu?", pron: "khǎw may-nuu khrêuang-dèum" },
        { thai: "เติมน้ำแข็งหน่อย", english: "More ice please", pron: "dterm nám-khǎeng nàwy" },
        { thai: "คิดเงินโต๊ะนี้", english: "Bill for this table", pron: "khít ngern dtó níi" },
        { thai: "ขอแท็กซี่ให้หน่อย", english: "Please get me a taxi", pron: "khǎw thaék-sîi hâi nàwy" },
        { thai: "กลับก่อนนะ", english: "I'm heading out first", pron: "glàp gàwn ná" },
        { thai: "คืนนี้สนุกมาก", english: "Tonight is really fun", pron: "kheun-níi sà-nùk mâak" }
      ]
    },

    sightseeing: {
      name: "Sightseeing",
      icon: "🏝️",
      items: [
        { thai: "ที่นี่สวยมาก", english: "This place is beautiful", pron: "thîi-nîi sǔay mâak" },
        { thai: "วัดนี้ชื่ออะไร", english: "What is this temple called?", pron: "wát níi chûe à-rai" },
        { thai: "ถ่ายรูปให้หน่อยได้ไหม", english: "Can you take a photo for me?", pron: "thàai-rûup hâi nàwy dâi mái" },
        { thai: "เข้าฟรีไหม", english: "Is entry free?", pron: "khâo free mái" },
        { thai: "ค่าเข้าเท่าไหร่", english: "How much is the entrance fee?", pron: "khâa khâo thâo-rài" },
        { thai: "เปิดถึงกี่โมง", english: "What time does it close?", pron: "bpèrt thǔeng gìi moong" },
        { thai: "จุดชมวิวอยู่ทางไหน", english: "Which way to the viewpoint?", pron: "jùt chom-wiu yùu thaang nǎi" },
        { thai: "ชายหาดอยู่ไกลไหม", english: "Is the beach far?", pron: "chaai-hàat yùu glai mái" },
        { thai: "เรือไปเกาะออกกี่โมง", english: "What time is the boat to the island?", pron: "ruea bpai gàw àawk gìi moong" },
        { thai: "มีทัวร์ครึ่งวันไหม", english: "Is there a half-day tour?", pron: "mii tuaa khrûeng wan mái" },
        { thai: "อยากเช่าสกู๊ตเตอร์", english: "I want to rent a scooter", pron: "yàak châo sà-gúut-dtêr" },
        { thai: "ค่าเช่าเท่าไหร่ต่อวัน", english: "How much is the rental per day?", pron: "khâa châo thâo-rài dtàw wan" },
        { thai: "มีเสื้อชูชีพไหม", english: "Are there life jackets?", pron: "mii sêua chuu-chiip mái" },
        { thai: "คลื่นแรงไหมวันนี้", english: "Are the waves strong today?", pron: "khlûen raeng mái wan-níi" },
        { thai: "พระอาทิตย์ตกกี่โมง", english: "What time is sunset?", pron: "phrá aa-thít dtòk gìi moong" }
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
    version: 2,
    categories: deepFreeze(CATEGORIES)
  });
})(typeof window !== 'undefined' ? window : this);
