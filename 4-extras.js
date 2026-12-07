/* Athar Tayeb v27: continuous full-surah playback for every reciter, surah download, Ruqyah section, version badge and safe update button.
   Adds behaviour only. The Quran bundle and existing data are not modified. Personal data in localStorage is never touched here. */
(()=>{
'use strict';
const VERSION='41';
const AC=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const RECS=[
 {id:'basit',ar:'عبد الباسط عبد الصمد (مرتل)',en:'Abdul Basit Abdus-Samad (Murattal)',read:51,base:'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/'},
 {id:'maher',ar:'ماهر المعيقلي',en:'Maher Al-Muaiqly',read:102,base:'https://cdn.mp3quran.net/audio/maher-muaiqly/r1/'},
 {id:'husary',ar:'محمود خليل الحصري',en:'Mahmoud Khalil Al-Husary',read:118,base:'https://cdn.mp3quran.net/audio/mahmoud-husary/r1/'},
 {id:'dosari',ar:'ياسر الدوسري',en:'Yasser Ad-Dossari',read:92,base:'https://cdn.mp3quran.net/audio/yasser-dosari/r1/'},
 {id:'jalil',ar:'خالد الجليل',en:'Khalid Al-Jalil',read:20,base:'https://cdn.mp3quran.net/audio/khalid-jalil/r1/'},
 {id:'alafasy',ar:'مشاري العفاسي',en:'Mishary Alafasy',read:123,base:'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/'},
 {id:'salimi',ar:'منصور السالمي',en:'Mansour Al-Salimi',read:245,base:'https://cdn.mp3quran.net/audio/mansour-salimi/r1/'},
 {id:'minshawi',ar:'محمد صديق المنشاوي (مرتل)',en:'Muhammad Siddiq Al-Minshawi (Murattal)',read:112,base:'https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/'},
 {id:'ghamdi',ar:'سعد الغامدي',en:'Saad Al-Ghamdi',read:30,base:'https://cdn.mp3quran.net/audio/saad-ghamdi/r1/'},
 {id:'sudais',ar:'عبد الرحمن السديس',en:'Abdul Rahman Al-Sudais',read:54,base:'https://cdn.mp3quran.net/audio/abdulrahman-sudais/r1/'},
 {id:'shuraim',ar:'سعود الشريم',en:'Saud Al-Shuraim',read:31,base:'https://cdn.mp3quran.net/audio/saud-shuraim/r1/'},
 {id:'ajmi',ar:'أحمد بن علي العجمي',en:'Ahmed ibn Ali Al-Ajmi',read:5,base:'https://cdn.mp3quran.net/audio/ahmad-ajmi/r1/'},
 {id:'qatami',ar:'ناصر القطامي',en:'Nasser Al-Qatami',read:86,base:'https://cdn.mp3quran.net/audio/nasser-qatami/r1/'},
 {id:'shatri',ar:'شيخ أبو بكر الشاطري',en:'Abu Bakr Al-Shatri',read:4,base:'https://cdn.mp3quran.net/audio/abubakr-shatri/r1/'},
 {id:'basfar',ar:'عبدالله بصفر',en:'Abdullah Basfar',read:60,base:'https://cdn.mp3quran.net/audio/abdullah-basfar/r1/'},
 {id:'fares',ar:'فارس عباد',en:'Fares Abbad',read:81,base:'https://cdn.mp3quran.net/audio/fares-abbad/r1/'},
 {id:'ayyub',ar:'محمد أيوب',en:'Muhammad Ayyub',read:109,base:'https://cdn.mp3quran.net/audio/muhammad-ayyub/r1/'},
 {id:'yamani',ar:'وديع اليمني',en:'Wadee Al-Yamani',read:219,base:'https://cdn.mp3quran.net/audio/wadee-yamani/r1/'},
 {id:'baleela',ar:'بندر بليله',en:'Bandar Baleela',read:217,base:'https://cdn.mp3quran.net/audio/bandar-baleela/r1/'},
 {id:'ibrahim-akhdar',ar:'إبراهيم الأخضر',en:'Ibrahim Al-Akdar',read:1,base:'https://cdn.mp3quran.net/audio/ibrahim-akhdar/r1/'},
 {id:'akram-alaqmi',ar:'أكرم العلاقمي',en:'Akram Alalaqmi',read:10,base:'https://cdn.mp3quran.net/audio/akram-alaqmi/r1/'},
 {id:'muhammad-tablawi',ar:'محمد الطبلاوي',en:'Mohammad Al-Tablaway',read:106,base:'https://cdn.mp3quran.net/audio/muhammad-tablawi/r1/'},
 {id:'muhammad-luhaidan',ar:'محمد اللحيدان',en:'Mohammed Al-Lohaidan',read:107,base:'https://cdn.mp3quran.net/audio/muhammad-luhaidan/r1/'},
 {id:'muhammad-muhaisni',ar:'محمد المحيسني',en:'Mohammed Al-Muhasny',read:108,base:'https://cdn.mp3quran.net/audio/muhammad-muhaisni/r1/'},
 {id:'muhammad-shah',ar:'محمد صالح عالم شاه',en:'Mohammad Saleh Alim Shah',read:110,base:'https://cdn.mp3quran.net/audio/muhammad-shah/r1/'},
 {id:'muhammad-jibreel',ar:'محمد جبريل',en:'Mohammed Jibreel',read:111,base:'https://cdn.mp3quran.net/audio/muhammad-jibreel/r1/'},
 {id:'muhammad-abdulkareem',ar:'محمد عبدالكريم',en:'Mohammad Abdullkarem',read:115,base:'https://cdn.mp3quran.net/audio/muhammad-abdulkareem/r1/'},
 {id:'muhammad-abdullah',ar:'محمد عبدالحكيم سعيد العبدالله — الدوري عن الكسائي',en:'Mohammad Al-Abdullah — Rewayat AlDorai A\'n Al-Kisa\'ai',read:117,base:'https://cdn.mp3quran.net/audio/muhammad-abdullah/r2/'},
 {id:'idrees-abkar',ar:'إدريس أبكر',en:'Idrees Abkr',read:12,base:'https://cdn.mp3quran.net/audio/idrees-abkar/r1/'},
 {id:'mahmoud-banna',ar:'محمود علي البنا',en:'Mahmoud Ali  Albanna',read:121,base:'https://cdn.mp3quran.net/audio/mahmoud-banna/r1/'},
 {id:'mustafa-ismail',ar:'مصطفى إسماعيل',en:'Mustafa Ismail',read:125,base:'https://cdn.mp3quran.net/audio/mustafa-ismail/r1/'},
 {id:'mustafa-lahouni',ar:'مصطفى اللاهوني',en:'Mustafa Al-Lahoni',read:126,base:'https://cdn.mp3quran.net/audio/mustafa-lahouni/r1/'},
 {id:'mustafa-azzawi',ar:'مصطفى رعد العزاوي',en:'Mustafa raad Alazawy',read:127,base:'https://cdn.mp3quran.net/audio/mustafa-azzawi/r1/'},
 {id:'muftah-saltani',ar:'مفتاح السلطني',en:'Muftah Alsaltany',read:182,base:'https://cdn.mp3quran.net/audio/muftah-saltani/r3/'},
 {id:'zain-ahmad',ar:'الزين محمد أحمد',en:'Alzain Mohammad Ahmad',read:13,base:'https://cdn.mp3quran.net/audio/zain-ahmad/r1/'},
 {id:'muhammad-saayed',ar:'محمد سايد — ورش عن نافع',en:'Mohammad Saayed — Rewayat Warsh A\'n Nafi\'',read:134,base:'https://cdn.mp3quran.net/audio/muhammad-saayed/r1/'},
 {id:'abdulelah-aoun',ar:'عبدالإله بن عون',en:'Abdulelah bin Aoun',read:136,base:'https://cdn.mp3quran.net/audio/abdulelah-aoun/r1/'},
 {id:'noreen-siddiq',ar:'نورين محمد صديق — الدوري عن أبي عمرو',en:'Noreen Mohammad Siddiq — Rewayat Aldori A\'n Abi Amr',read:138,base:'https://cdn.mp3quran.net/audio/noreen-siddiq/r1/'},
 {id:'majed-zamil',ar:'ماجد الزامل',en:'Majed Al-Zamil',read:139,base:'https://cdn.mp3quran.net/audio/majed-zamil/r1/'},
 {id:'yassen-jazairi',ar:'القارئ ياسين — ورش عن نافع',en:'Al-Qaria Yassen — Rewayat Warsh A\'n Nafi\'',read:14,base:'https://cdn.mp3quran.net/audio/yassen-jazairi/r1/'},
 {id:'maher-shakhashiro',ar:'ماهر شخاشيرو',en:'Maher Shakhashero',read:149,base:'https://cdn.mp3quran.net/audio/maher-shakhashiro/r1/'},
 {id:'mahmoud-sheimy',ar:'محمود الشيمي — الدوري عن الكسائي',en:'Mahmood AlSheimy — Rewayat AlDorai A\'n Al-Kisa\'ai',read:151,base:'https://cdn.mp3quran.net/audio/mahmoud-sheimy/r1/'},
 {id:'yasser-salama',ar:'ياسر سلامة',en:'Yasser Salamah',read:152,base:'https://cdn.mp3quran.net/audio/yasser-salama/r1/'},
 {id:'khalid-mohanna',ar:'خالد المهنا',en:'Khalid Almohana',read:159,base:'https://cdn.mp3quran.net/audio/khalid-mohanna/r1/'},
 {id:'laayoun-kouchi',ar:'العيون الكوشي — ورش عن نافع',en:'Aloyoon Al-Koshi — Rewayat Warsh A\'n Nafi\'',read:16,base:'https://cdn.mp3quran.net/audio/laayoun-kouchi/r1/'},
 {id:'adel-kalbani',ar:'عادل الكلباني',en:'Adel Al-Khalbany',read:160,base:'https://cdn.mp3quran.net/audio/adel-kalbani/r1/'},
 {id:'musa-bilal',ar:'موسى بلال',en:'Mousa Bilal',read:161,base:'https://cdn.mp3quran.net/audio/musa-bilal/r1/'},
 {id:'hatem-waer',ar:'حاتم فريد الواعر',en:'Hatem Fareed Alwaer',read:163,base:'https://cdn.mp3quran.net/audio/hatem-waer/r1/'},
 {id:'ibrahim-jormy',ar:'إبراهيم الجرمي',en:'Ibrahim Aljormy',read:164,base:'https://cdn.mp3quran.net/audio/ibrahim-jormy/r1/'},
 {id:'mahmoud-rifai',ar:'محمود الرفاعي',en:'Mahmood Al rifai',read:165,base:'https://cdn.mp3quran.net/audio/mahmoud-rifai/r1/'},
 {id:'tawfeeq-sayegh',ar:'توفيق الصايغ',en:'Tawfeeq As-Sayegh',read:17,base:'https://cdn.mp3quran.net/audio/tawfeeq-sayegh/r1/'},
 {id:'ibrahim-dosari',ar:'إبراهيم الدوسري',en:'Ibrahim Aldosari',read:232,base:'https://cdn.mp3quran.net/audio/ibrahim-dosari/r2/'},
 {id:'jamal-abdullah',ar:'جمال شاكر عبدالله',en:'Jamal Shaker Abdullah',read:18,base:'https://cdn.mp3quran.net/audio/jamal-abdullah/r1/'},
 {id:'jamaan-osaimi',ar:'جمعان العصيمي',en:'Jamaan Alosaimi',read:181,base:'https://cdn.mp3quran.net/audio/jamaan-osaimi/r1/'},
 {id:'yousef-ahmad',ar:'يوسف بن نوح أحمد',en:'Yousef Bin Noah Ahmad',read:193,base:'https://cdn.mp3quran.net/audio/yousef-ahmad/r1/'},
 {id:'moeedh-harthi',ar:'معيض الحارثي',en:'Moeedh Alharthi',read:197,base:'https://cdn.mp3quran.net/audio/moeedh-harthi/r1/'},
 {id:'muhammad-shareef',ar:'محمد رشاد الشريف',en:'Mohammad Rashad Alshareef',read:198,base:'https://cdn.mp3quran.net/audio/muhammad-shareef/r1/'},
 {id:'ahmad-tarabulsi',ar:'أحمد الطرابلسي',en:'Ahmed Al-trabulsi',read:201,base:'https://cdn.mp3quran.net/audio/ahmad-tarabulsi/r2/'},
 {id:'abdullah-kandari',ar:'عبدالله الكندري',en:'Abdullah Al-Kandari',read:202,base:'https://cdn.mp3quran.net/audio/abdullah-kandari/r1/'},
 {id:'ahmad-amer',ar:'أحمد عامر',en:'Ahmed Amer',read:203,base:'https://cdn.mp3quran.net/audio/ahmad-amer/r1/'},
 {id:'muhammad-khan',ar:'محمد عثمان خان',en:'Mohammed Osman Khan',read:206,base:'https://cdn.mp3quran.net/audio/muhammad-khan/r1/'},
 {id:'dokali-alim',ar:'الدوكالي محمد العالم — قالون عن نافع',en:'Addokali Mohammad Alalim — Rewayat Qalon A\'n Nafi\'',read:208,base:'https://cdn.mp3quran.net/audio/dokali-alim/r1/'},
 {id:'khalid-qahtani',ar:'خالد القحطاني',en:'Khaled Al-Qahtani',read:21,base:'https://cdn.mp3quran.net/audio/khalid-qahtani/r1/'},
 {id:'fateh-zubair',ar:'الفاتح محمد الزبير — الدوري عن أبي عمرو',en:'Alfateh Alzubair — Rewayat Aldori A\'n Abi Amr',read:211,base:'https://cdn.mp3quran.net/audio/fateh-zubair/r1/'},
 {id:'abdullah-qarafi',ar:'عبدالله القرافي',en:'Abdullah Alqarafi',read:10914,base:'https://cdn.mp3quran.net/audio/abdullah-qarafi/r1/'},
 {id:'abdulbadi-ghailan',ar:'عبدالبديع غيلان',en:'Abdulbadi Ghailan',read:10915,base:'https://cdn.mp3quran.net/audio/abdulbadi-ghailan/r1/'},
 {id:'muhammad-burhaji',ar:'محمد برهجي',en:'Muhammad Burhaji',read:340,base:'https://cdn.mp3quran.net/audio/muhammad-burhaji/r1/'},
 {id:'yousef-aidarous',ar:'يوسف العيدروس — حفص عن عاصم',en:'Yusuf ALaidroos — Rewayat Hafs A\'n Assem',read:10904,base:'https://cdn.mp3quran.net/audio/yousef-aidarous/r1/'},
 {id:'hassan-daghriri',ar:'حسن الدغريري',en:'Hassan Aldaghriri',read:10905,base:'https://cdn.mp3quran.net/audio/hassan-daghriri/r1/'},
 {id:'muhammad-faqih',ar:'محمد الفقيه',en:'Muhammad Al Faqih',read:10906,base:'https://cdn.mp3quran.net/audio/muhammad-faqih/r1/'},
 {id:'junaid-abdullah',ar:'جنيد آدم عبدالله',en:'Junaid Adam Abdullah',read:10908,base:'https://cdn.mp3quran.net/audio/junaid-abdullah/r1/'},
 {id:'khalid-ziyadi',ar:'خالد الزيادي',en:'Khalid Alziyadi',read:10909,base:'https://cdn.mp3quran.net/audio/khalid-ziyadi/r1/'},
 {id:'abdulrahman-badr',ar:'عبدالرحمن بن عبدالرزاق البدر',en:'Abdul Rahman bin Abdul Razzaq Al Badr',read:10913,base:'https://cdn.mp3quran.net/audio/abdulrahman-badr/r1/'},
 {id:'alijon-hamdan',ar:'عليجان قوري حمدان',en:'Alijon Qori',read:10917,base:'https://cdn.mp3quran.net/audio/alijon-hamdan/r1/'},
 {id:'muhammad-zubaidi',ar:'محمد الزبيدي',en:'Mohammed Al-Zubaidi',read:10918,base:'https://cdn.mp3quran.net/audio/muhammad-zubaidi/r1/'},
 {id:'abdelmoujib-benkirane',ar:'عبد المجيب بنكيران — ورش عن نافع',en:'Abdelmoujib Benkirane — Rewayat Warsh A\'n Nafi\'',read:10920,base:'https://cdn.mp3quran.net/audio/abdelmoujib-benkirane/r1/'},
 {id:'tareq-daawob',ar:'طارق عبدالغني دعوب — قالون عن نافع',en:'Tareq Abdulgani daawob — Rewayat Qalon A\'n Nafi\'',read:212,base:'https://cdn.mp3quran.net/audio/tareq-daawob/r1/'},
 {id:'asim-luhaidan',ar:'عاصم اللحیدان',en:'Asim Al-Luhaidan',read:10922,base:'https://cdn.mp3quran.net/audio/asim-luhaidan/r1/'},
 {id:'mahmoud-harfoush',ar:'محمود حرفوش',en:'Mahmoud Harfoush',read:10923,base:'https://cdn.mp3quran.net/audio/mahmoud-harfoush/r1/'},
 {id:'server15-mp3quran-net-a-rushdi-lmusshaf-l-o-lim',ar:'أيمن رشدي سويد — حفص عن عاصم',en:'Ayman Rushdi Swaid — Rewayat Hafs A\'n Assem',read:10925,base:'https://server15.mp3quran.net/a-rushdi/Almusshaf-Al-Mo-lim/'},
 {id:'server15-mp3quran-net-m-gharbi-ewayat-arsh-n-afi',ar:'مصطفى غربي — ورش عن نافع',en:'Mustapha Gharbi — Rewayat Warsh A\'n Nafi\'',read:10926,base:'https://server15.mp3quran.net/m-gharbi/Rewayat-Warsh-A-n-Nafi/'},
 {id:'khalid-abdulkafi',ar:'خالد عبدالكافي',en:'Khalid Abdulkafi',read:22,base:'https://cdn.mp3quran.net/audio/khalid-abdulkafi/r1/'},
 {id:'raad-kurdi',ar:'رعد محمد الكردي',en:'Raad Al Kurdi',read:221,base:'https://cdn.mp3quran.net/audio/raad-kurdi/r1/'},
 {id:'abdulrahman-oosi',ar:'عبدالرحمن العوسي',en:'Abdulrahman Aloosi',read:225,base:'https://cdn.mp3quran.net/audio/abdulrahman-oosi/r1/'},
 {id:'muhammad-khalil',ar:'محمد خليل القارئ',en:'Mohammad Khalil Al-Qari',read:229,base:'https://cdn.mp3quran.net/audio/muhammad-khalil/r1/'},
 {id:'rami-duais',ar:'رامي الدعيس',en:'Rami Aldeais',read:230,base:'https://cdn.mp3quran.net/audio/rami-duais/r1/'},
 {id:'abdulrahman-majed',ar:'عبدالرحمن الماجد',en:'Abdulrahman Al-Majed',read:236,base:'https://cdn.mp3quran.net/audio/abdulrahman-majed/r1/'},
 {id:'marwan-akri',ar:'مروان العكري — قالون عن نافع',en:'Marwan Alakri — Rewayat Qalon A\'n Nafi\'',read:287,base:'https://cdn.mp3quran.net/audio/marwan-akri/r1/'},
 {id:'khalifa-tunaiji',ar:'خليفة الطنيجي',en:'Khalifa Altunaiji',read:24,base:'https://cdn.mp3quran.net/audio/khalifa-tunaiji/r1/'},
 {id:'abdullah-mousa',ar:'عبدالله الموسى',en:'Abdullah Al-Mousa',read:243,base:'https://cdn.mp3quran.net/audio/abdullah-mousa/r1/'},
 {id:'abdullah-khalaf',ar:'عبدالله الخلف',en:'Abdullah Al-Khalaf',read:244,base:'https://cdn.mp3quran.net/audio/abdullah-khalaf/r1/'},
 {id:'nasser-asfour',ar:'ناصر العصفور',en:'Nasser Alosfor',read:248,base:'https://cdn.mp3quran.net/audio/nasser-asfour/r1/'},
 {id:'dawood-hamza',ar:'داود حمزة',en:'Dawood Hamza',read:25,base:'https://cdn.mp3quran.net/audio/dawood-hamza/r1/'},
 {id:'muhammad-bukhait',ar:'محمد البخيت',en:'Mohammad Albukheet',read:250,base:'https://cdn.mp3quran.net/audio/muhammad-bukhait/r1/'},
 {id:'nasser-majed',ar:'ناصر الماجد',en:'Nasser Almajed',read:251,base:'https://cdn.mp3quran.net/audio/nasser-majed/r1/'},
 {id:'ahmad-suwailem',ar:'أحمد السويلم',en:'Ahmed Al-Swailem',read:252,base:'https://cdn.mp3quran.net/audio/ahmad-suwailem/r1/'},
 {id:'badr-turki',ar:'بدر التركي',en:'Bader Alturki',read:254,base:'https://cdn.mp3quran.net/audio/badr-turki/r1/'},
 {id:'ahmad-shaheen',ar:'أحمد خليل شاهين',en:'Ahmad Shaheen',read:256,base:'https://cdn.mp3quran.net/audio/ahmad-shaheen/r1/'},
 {id:'saad-muqrin',ar:'سعد المقرن',en:'Saad Almqren',read:257,base:'https://cdn.mp3quran.net/audio/saad-muqrin/r1/'},
 {id:'ahmad-nufais',ar:'أحمد النفيس',en:'Ahmad Al Nufais',read:259,base:'https://cdn.mp3quran.net/audio/ahmad-nufais/r1/'},
 {id:'omar-duraiwiz',ar:'عمر الدريويز',en:'Omar Al Darweez',read:260,base:'https://cdn.mp3quran.net/audio/omar-duraiwiz/r1/'},
 {id:'ahmad-deeban',ar:'أحمد ديبان',en:'Ahmad Deban',read:265,base:'https://cdn.mp3quran.net/audio/ahmad-deeban/r1/'},
 {id:'abdullah-kamel',ar:'عبدالله كامل',en:'Abdullah Kamel',read:267,base:'https://cdn.mp3quran.net/audio/abdullah-kamel/r1/'},
 {id:'peshawa-kurdi',ar:'بيشه وا قادر الكردي',en:'Peshawa Qadr Al-Kurdi',read:268,base:'https://cdn.mp3quran.net/audio/peshawa-kurdi/r1/'},
 {id:'rachid-belalia',ar:'رشيد بلعالية — ورش عن نافع',en:'Rachid Belalya — Rewayat Warsh A\'n Nafi\'',read:27,base:'https://cdn.mp3quran.net/audio/rachid-belalia/r1/'},
 {id:'nadhir-maliki',ar:'نذير المالكي',en:'Nathier Almalki',read:271,base:'https://cdn.mp3quran.net/audio/nadhir-maliki/r1/'},
 {id:'okasha-kameny',ar:'عكاشة كميني — البزي عن ابن كثير',en:'Okasha Kameny — Rewayat Albizi A\'n Ibn Katheer',read:296,base:'https://cdn.mp3quran.net/audio/okasha-kameny/r2/'},
 {id:'haitham-dukhain',ar:'هيثم الدخين — حفص عن عاصم',en:'Haitham Aldukhain — Rewayat Hafs A\'n Assem',read:273,base:'https://cdn.mp3quran.net/audio/haitham-dukhain/r1/'},
 {id:'muhammad-abusnaina',ar:'محمد أبو سنينة — قالون عن نافع',en:'Muhammad Abu Sneina — Rewayat Qalon A\'n Nafi\'',read:274,base:'https://cdn.mp3quran.net/audio/muhammad-abusnaina/r1/'},
 {id:'muhammad-qeniwa',ar:'محمد الأمين قنيوة — قالون عن نافع',en:'Mohammed Al-Amin Qeniwa — Rewayat Qalon A\'n Nafi\'',read:275,base:'https://cdn.mp3quran.net/audio/muhammad-qeniwa/r1/'},
 {id:'mahmoud-abdulhakam',ar:'محمود عبدالحكم',en:'Mahmoud Abdul Hakam',read:277,base:'https://cdn.mp3quran.net/audio/mahmoud-abdulhakam/r1/'},
 {id:'ahmad-masarawi',ar:'أحمد عيسى المعصراوي',en:'Ahmad Issa Al Maasaraawi',read:289,base:'https://cdn.mp3quran.net/audio/ahmad-masarawi/r1/'},
 {id:'ibrahim-kshidan',ar:'إبراهيم كشيدان — قالون عن نافع',en:'Ibrahim Kshidan — Rewayat Qalon A\'n Nafi\'',read:291,base:'https://cdn.mp3quran.net/audio/ibrahim-kshidan/r1/'},
 {id:'hashim-abudalal',ar:'هاشم أبو دلال',en:'Hashim Abu Dalal',read:292,base:'https://cdn.mp3quran.net/audio/hashim-abudalal/r1/'},
 {id:'fouad-khamiri',ar:'فؤاد الخامري',en:'Fouad Alkhamery',read:293,base:'https://cdn.mp3quran.net/audio/fouad-khamiri/r1/'},
 {id:'sayed-hashemi',ar:'سيد أحمد هاشمي',en:'Sayed Ahmad Hashemi',read:294,base:'https://cdn.mp3quran.net/audio/sayed-hashemi/r1/'},
 {id:'khalid-mohammadi',ar:'خالد كريم محمدي',en:'Khalid Mohammadi',read:295,base:'https://cdn.mp3quran.net/audio/khalid-mohammadi/r1/'},
 {id:'malallah-jaber',ar:'مال الله عبدالرحمن الجابر',en:'Mal-Allah Abdulrhman Aljaber',read:297,base:'https://cdn.mp3quran.net/audio/malallah-jaber/r1/'},
 {id:'salman-siddiq',ar:'سلمان الصديق',en:'Salman Alsadeiq',read:298,base:'https://cdn.mp3quran.net/audio/salman-siddiq/r1/'},
 {id:'hassan-saleh',ar:'حسن صالح',en:'Hasan Saleh',read:299,base:'https://cdn.mp3quran.net/audio/hassan-saleh/r1/'},
 {id:'abdulrahman-shahat',ar:'عبدالرحمن الشحات',en:'Abdulrahman Alshahhat',read:302,base:'https://cdn.mp3quran.net/audio/abdulrahman-shahat/r1/'},
 {id:'issa-sanankoua',ar:'عيسى عمر سناكو',en:'Issa Omar Sanankoua',read:303,base:'https://cdn.mp3quran.net/audio/issa-sanankoua/r1/'},
 {id:'saleh-quraishi',ar:'صالح القريشي',en:'Saleh Alquraishi',read:306,base:'https://cdn.mp3quran.net/audio/saleh-quraishi/r1/'},
 {id:'ibrahim-asiri',ar:'إبراهيم العسيري',en:'Ibrahim Al-Asiri',read:3,base:'https://cdn.mp3quran.net/audio/ibrahim-asiri/r1/'},
 {id:'saleh-shamrani',ar:'صالح الشمراني',en:'Saleh Alshamrani',read:300,base:'https://cdn.mp3quran.net/audio/saleh-shamrani/r1/'},
 {id:'faisal-hajri',ar:'فيصل الهاجري',en:'Faisal Al-Hajry',read:307,base:'https://cdn.mp3quran.net/audio/faisal-hajri/r1/'},
 {id:'anas-emadi',ar:'أنس العمادي',en:'Anas Alemadi',read:314,base:'https://cdn.mp3quran.net/audio/anas-emadi/r1/'},
 {id:'abdulkareem-hazmi',ar:'عبدالكريم الحازمي',en:'Abdulkareem Alhazmi',read:316,base:'https://cdn.mp3quran.net/audio/abdulkareem-hazmi/r1/'},
 {id:'sahl-yassin',ar:'سهل ياسين',en:'Sahl Yassin',read:32,base:'https://cdn.mp3quran.net/audio/sahl-yassin/r1/'},
 {id:'zaki-daghistani',ar:'زكي داغستاني',en:'Zaki Daghistani',read:33,base:'https://cdn.mp3quran.net/audio/zaki-daghistani/r1/'},
 {id:'sayed-ramadan',ar:'سيد رمضان',en:'Sayeed Ramadan',read:36,base:'https://cdn.mp3quran.net/audio/sayed-ramadan/r1/'},
 {id:'shirzad-taher',ar:'شيرزاد عبدالرحمن طاهر',en:'Shirazad Taher',read:38,base:'https://cdn.mp3quran.net/audio/shirzad-taher/r1/'},
 {id:'saber-abdulhakam',ar:'صابر عبدالحكم',en:'Saber Abdulhakm',read:322,base:'https://cdn.mp3quran.net/audio/saber-abdulhakam/r2/'},
 {id:'saleh-sahood',ar:'صالح الصاهود',en:'Saleh Alsahood',read:40,base:'https://cdn.mp3quran.net/audio/saleh-sahood/r1/'},
 {id:'saleh-habdan',ar:'صالح الهبدان',en:'Saleh Al-Habdan',read:42,base:'https://cdn.mp3quran.net/audio/saleh-habdan/r1/'},
 {id:'salah-budair',ar:'صلاح البدير',en:'Salah Albudair',read:43,base:'https://cdn.mp3quran.net/audio/salah-budair/r1/'},
 {id:'salah-hashim',ar:'صلاح الهاشم',en:'Salah Alhashim',read:44,base:'https://cdn.mp3quran.net/audio/salah-hashim/r1/'},
 {id:'salah-bukhatir',ar:'صلاح بو خاطر',en:'Slaah Bukhatir',read:46,base:'https://cdn.mp3quran.net/audio/salah-bukhatir/r1/'},
 {id:'mukhtar-haj',ar:'مختار الحاج',en:'Mukhtar Al-Haj',read:283,base:'https://cdn.mp3quran.net/audio/mukhtar-haj/r1/'},
 {id:'adel-rayyan',ar:'عادل ريان',en:'Adel Ryyan',read:48,base:'https://cdn.mp3quran.net/audio/adel-rayyan/r1/'},
 {id:'abdulbari-thubaiti',ar:'عبدالبارئ الثبيتي',en:'Abdelbari Al-Toubayti',read:49,base:'https://cdn.mp3quran.net/audio/abdulbari-thubaiti/r1/'},
 {id:'abdulbari-muhammad',ar:'عبدالبارئ محمد',en:'Abdulbari Mohammad',read:50,base:'https://cdn.mp3quran.net/audio/abdulbari-muhammad/r1/'},
 {id:'abdulaziz-ahmad',ar:'عبدالعزيز الأحمد',en:'Abdul Aziz Al-Ahmad',read:55,base:'https://cdn.mp3quran.net/audio/abdulaziz-ahmad/r1/'},
 {id:'abdulaziz-zahrani',ar:'عبدالعزيز الزهراني',en:'Abdulaziz Az-Zahrani',read:56,base:'https://cdn.mp3quran.net/audio/abdulaziz-zahrani/r1/'},
 {id:'abdullah-buaijan',ar:'عبدالله البعيجان',en:'Abdullah Albuajan',read:58,base:'https://cdn.mp3quran.net/audio/abdullah-buaijan/r1/'},
 {id:'abdullah-matrood',ar:'عبدالله المطرود',en:'Abdullah Al-Mattrod',read:59,base:'https://cdn.mp3quran.net/audio/abdullah-matrood/r1/'},
 {id:'ahmad-hawashi',ar:'أحمد الحواشي',en:'Ahmad Al-Hawashi',read:6,base:'https://cdn.mp3quran.net/audio/ahmad-hawashi/r1/'},
 {id:'abdullah-khayyat',ar:'عبدالله خياط',en:'Abdullah Khayyat',read:61,base:'https://cdn.mp3quran.net/audio/abdullah-khayyat/r1/'},
 {id:'abdullah-juhani',ar:'عبدالله عواد الجهني',en:'Abdullah Al-Johany',read:62,base:'https://cdn.mp3quran.net/audio/abdullah-juhani/r1/'},
 {id:'abdullah-ghailan',ar:'عبدالله غيلان',en:'Abdullah Qaulan',read:63,base:'https://cdn.mp3quran.net/audio/abdullah-ghailan/r1/'},
 {id:'abdulrasheed-sufi',ar:'عبدالرشيد صوفي',en:'Abdulrasheed Soufi',read:258,base:'https://cdn.mp3quran.net/audio/abdulrasheed-sufi/r3/'},
 {id:'abdulmohsen-harthi',ar:'عبدالمحسن الحارثي',en:'Abdulmohsin Al-Harthy',read:66,base:'https://cdn.mp3quran.net/audio/abdulmohsen-harthi/r1/'},
 {id:'abdulmohsen-qasim',ar:'عبدالمحسن القاسم',en:'Abdulmohsen Al-Qasim',read:67,base:'https://cdn.mp3quran.net/audio/abdulmohsen-qasim/r1/'},
 {id:'abdulmohsen-obaikan',ar:'عبدالمحسن العبيكان',en:'Abdulmohsin Al-Obaikan',read:69,base:'https://cdn.mp3quran.net/audio/abdulmohsen-obaikan/r1/'},
 {id:'abdulhadi-kanakeri',ar:'عبدالهادي أحمد كناكري',en:'Abdulhadi Kanakeri',read:70,base:'https://cdn.mp3quran.net/audio/abdulhadi-kanakeri/r1/'},
 {id:'abdulwadood-haneef',ar:'عبدالودود حنيف',en:'Abdulwadood Haneef',read:71,base:'https://cdn.mp3quran.net/audio/abdulwadood-haneef/r1/'},
 {id:'abdulwali-arkani',ar:'عبدالولي الأركاني',en:'Abdulwali Al-Arkani',read:72,base:'https://cdn.mp3quran.net/audio/abdulwali-arkani/r1/'},
 {id:'ali-hudhaifi',ar:'علي بن عبدالرحمن الحذيفي',en:'Ali Alhuthaifi',read:74,base:'https://cdn.mp3quran.net/audio/ali-hudhaifi/r1/'},
 {id:'ali-jaber',ar:'علي جابر',en:'Ali Jaber',read:76,base:'https://cdn.mp3quran.net/audio/ali-jaber/r1/'},
 {id:'ali-souissi',ar:'علي حجاج السويسي',en:'Ali Hajjaj Alsouasi',read:77,base:'https://cdn.mp3quran.net/audio/ali-souissi/r1/'},
 {id:'imad-hafez',ar:'عماد زهير حافظ',en:'Emad Hafez',read:78,base:'https://cdn.mp3quran.net/audio/imad-hafez/r1/'},
 {id:'abdulaziz-turki',ar:'عبدالعزيز التركي',en:'Abdulaziz Alturki',read:282,base:'https://cdn.mp3quran.net/audio/abdulaziz-turki/r1/'},
 {id:'ahmad-saber',ar:'أحمد صابر',en:'Ahmad Saber',read:8,base:'https://cdn.mp3quran.net/audio/ahmad-saber/r1/'},
 {id:'omar-kazabri',ar:'عمر القزابري — ورش عن نافع',en:'Omar Al-Qazabri — Rewayat Warsh A\'n Nafi\'',read:80,base:'https://cdn.mp3quran.net/audio/omar-kazabri/r1/'},
 {id:'nabil-rifai',ar:'نبيل الرفاعي',en:'Nabil Al Rifay',read:87,base:'https://cdn.mp3quran.net/audio/nabil-rifai/r1/'},
 {id:'neama-hassan',ar:'نعمة الحسان',en:'Neamah Al-Hassan',read:88,base:'https://cdn.mp3quran.net/audio/neama-hassan/r1/'},
 {id:'hani-rifai',ar:'هاني الرفاعي',en:'Hani Arrifai',read:89,base:'https://cdn.mp3quran.net/audio/hani-rifai/r1/'},
 {id:'ahmad-naina',ar:'أحمد نعينع',en:'Ahmad Nauina',read:9,base:'https://cdn.mp3quran.net/audio/ahmad-naina/r1/'},
 {id:'waleed-naehi',ar:'وليد النائحي — قالون عن نافع من طريق أبي نشيط',en:'Waleed Alnaehi — Rewayat Qalon A\'n Nafi\' Men Tariq Abi Nasheet',read:91,base:'https://cdn.mp3quran.net/audio/waleed-naehi/r1/'},
 {id:'yasser-qurashi',ar:'ياسر القرشي',en:'Yasser Al-Qurashi',read:93,base:'https://cdn.mp3quran.net/audio/yasser-qurashi/r1/'},
 {id:'yasser-mazrouei',ar:'ياسر المزروعي  — قراءة يعقوب الحضرمي بروايتي رويس وروح',en:'Yasser Al-Mazroyee — Rewayat Rowis and Rawh A\'n Yakoob Al Hadrami',read:95,base:'https://cdn.mp3quran.net/audio/yasser-mazrouei/r1/'},
 {id:'yahya-hawwa',ar:'يحيى حوا',en:'Yahya Hawwa',read:96,base:'https://cdn.mp3quran.net/audio/yahya-hawwa/r1/'},
 {id:'yousef-shoaey',ar:'يوسف الشويعي',en:'Yousef Alshoaey',read:97,base:'https://cdn.mp3quran.net/audio/yousef-shoaey/r1/'},
 {id:'abdullah-abdal',ar:'عبدالله عبدل',en:'Abdullah Abdal',read:284,base:'https://cdn.mp3quran.net/audio/abdullah-abdal/r1/'}
];
const SURAHS=[{"n":"الفاتحة","e":"Al-Faatiha"},{"n":"البقرة","e":"Al-Baqara"},{"n":"آل عمران","e":"Aal-i-Imraan"},{"n":"النساء","e":"An-Nisaa"},{"n":"المائدة","e":"Al-Maaida"},{"n":"الأنعام","e":"Al-An'aam"},{"n":"الأعراف","e":"Al-A'raaf"},{"n":"الأنفال","e":"Al-Anfaal"},{"n":"التوبة","e":"At-Tawba"},{"n":"يونس","e":"Yunus"},{"n":"هود","e":"Hud"},{"n":"يوسف","e":"Yusuf"},{"n":"الرعد","e":"Ar-Ra'd"},{"n":"ابراهيم","e":"Ibrahim"},{"n":"الحجر","e":"Al-Hijr"},{"n":"النحل","e":"An-Nahl"},{"n":"الإسراء","e":"Al-Israa"},{"n":"الكهف","e":"Al-Kahf"},{"n":"مريم","e":"Maryam"},{"n":"طه","e":"Taa-Haa"},{"n":"الأنبياء","e":"Al-Anbiyaa"},{"n":"الحج","e":"Al-Hajj"},{"n":"المؤمنون","e":"Al-Muminoon"},{"n":"النور","e":"An-Noor"},{"n":"الفرقان","e":"Al-Furqaan"},{"n":"الشعراء","e":"Ash-Shu'araa"},{"n":"النمل","e":"An-Naml"},{"n":"القصص","e":"Al-Qasas"},{"n":"العنكبوت","e":"Al-Ankaboot"},{"n":"الروم","e":"Ar-Room"},{"n":"لقمان","e":"Luqman"},{"n":"السجدة","e":"As-Sajda"},{"n":"الأحزاب","e":"Al-Ahzaab"},{"n":"سبإ","e":"Saba"},{"n":"فاطر","e":"Faatir"},{"n":"يس","e":"Yaseen"},{"n":"الصافات","e":"As-Saaffaat"},{"n":"ص","e":"Saad"},{"n":"الزمر","e":"Az-Zumar"},{"n":"غافر","e":"Al-Ghaafir"},{"n":"فصلت","e":"Fussilat"},{"n":"الشورى","e":"Ash-Shura"},{"n":"الزخرف","e":"Az-Zukhruf"},{"n":"الدخان","e":"Ad-Dukhaan"},{"n":"الجاثية","e":"Al-Jaathiya"},{"n":"الأحقاف","e":"Al-Ahqaf"},{"n":"محمد","e":"Muhammad"},{"n":"الفتح","e":"Al-Fath"},{"n":"الحجرات","e":"Al-Hujuraat"},{"n":"ق","e":"Qaaf"},{"n":"الذاريات","e":"Adh-Dhaariyat"},{"n":"الطور","e":"At-Tur"},{"n":"النجم","e":"An-Najm"},{"n":"القمر","e":"Al-Qamar"},{"n":"الرحمن","e":"Ar-Rahmaan"},{"n":"الواقعة","e":"Al-Waaqia"},{"n":"الحديد","e":"Al-Hadid"},{"n":"المجادلة","e":"Al-Mujaadila"},{"n":"الحشر","e":"Al-Hashr"},{"n":"الممتحنة","e":"Al-Mumtahana"},{"n":"الصف","e":"As-Saff"},{"n":"الجمعة","e":"Al-Jumu'a"},{"n":"المنافقون","e":"Al-Munaafiqoon"},{"n":"التغابن","e":"At-Taghaabun"},{"n":"الطلاق","e":"At-Talaaq"},{"n":"التحريم","e":"At-Tahrim"},{"n":"الملك","e":"Al-Mulk"},{"n":"القلم","e":"Al-Qalam"},{"n":"الحاقة","e":"Al-Haaqqa"},{"n":"المعارج","e":"Al-Ma'aarij"},{"n":"نوح","e":"Nooh"},{"n":"الجن","e":"Al-Jinn"},{"n":"المزمل","e":"Al-Muzzammil"},{"n":"المدثر","e":"Al-Muddaththir"},{"n":"القيامة","e":"Al-Qiyaama"},{"n":"الانسان","e":"Al-Insaan"},{"n":"المرسلات","e":"Al-Mursalaat"},{"n":"النبإ","e":"An-Naba"},{"n":"النازعات","e":"An-Naazi'aat"},{"n":"عبس","e":"Abasa"},{"n":"التكوير","e":"At-Takwir"},{"n":"الإنفطار","e":"Al-Infitaar"},{"n":"المطففين","e":"Al-Mutaffifin"},{"n":"الإنشقاق","e":"Al-Inshiqaaq"},{"n":"البروج","e":"Al-Burooj"},{"n":"الطارق","e":"At-Taariq"},{"n":"الأعلى","e":"Al-A'laa"},{"n":"الغاشية","e":"Al-Ghaashiya"},{"n":"الفجر","e":"Al-Fajr"},{"n":"البلد","e":"Al-Balad"},{"n":"الشمس","e":"Ash-Shams"},{"n":"الليل","e":"Al-Lail"},{"n":"الضحى","e":"Ad-Dhuhaa"},{"n":"الشرح","e":"Ash-Sharh"},{"n":"التين","e":"At-Tin"},{"n":"العلق","e":"Al-Alaq"},{"n":"القدر","e":"Al-Qadr"},{"n":"البينة","e":"Al-Bayyina"},{"n":"الزلزلة","e":"Az-Zalzala"},{"n":"العاديات","e":"Al-Aadiyaat"},{"n":"القارعة","e":"Al-Qaari'a"},{"n":"التكاثر","e":"At-Takaathur"},{"n":"العصر","e":"Al-Asr"},{"n":"الهمزة","e":"Al-Humaza"},{"n":"الفيل","e":"Al-Fil"},{"n":"قريش","e":"Quraish"},{"n":"الماعون","e":"Al-Maa'un"},{"n":"الكوثر","e":"Al-Kawthar"},{"n":"الكافرون","e":"Al-Kaafiroon"},{"n":"النصر","e":"An-Nasr"},{"n":"المسد","e":"Al-Masad"},{"n":"الإخلاص","e":"Al-Ikhlaas"},{"n":"الفلق","e":"Al-Falaq"},{"n":"الناس","e":"An-Naas"}];
const KEY='athar-reciter-v22';
const NKEY='athar-autonext-v30';
const autoNext=()=>{try{return localStorage.getItem(NKEY)==='1'}catch(e){return false}};
const TXT={"2:255": "ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌۭ وَلَا نَوْمٌۭ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍۢ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ", "2:285": "ءَامَنَ ٱلرَّسُولُ بِمَآ أُنزِلَ إِلَيْهِ مِن رَّبِّهِۦ وَٱلْمُؤْمِنُونَ ۚ كُلٌّ ءَامَنَ بِٱللَّهِ وَمَلَٰٓئِكَتِهِۦ وَكُتُبِهِۦ وَرُسُلِهِۦ لَا نُفَرِّقُ بَيْنَ أَحَدٍۢ مِّن رُّسُلِهِۦ ۚ وَقَالُوا۟ سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ ٱلْمَصِيرُ", "2:286": "لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا ٱكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَآ إِن نَّسِينَآ أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَآ إِصْرًۭا كَمَا حَمَلْتَهُۥ عَلَى ٱلَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِۦ ۖ وَٱعْفُ عَنَّا وَٱغْفِرْ لَنَا وَٱرْحَمْنَآ ۚ أَنتَ مَوْلَىٰنَا فَٱنصُرْنَا عَلَى ٱلْقَوْمِ ٱلْكَٰفِرِينَ", "1:1": "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ", "1:2": "ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ", "1:3": "ٱلرَّحْمَٰنِ ٱلرَّحِيمِ", "1:4": "مَٰلِكِ يَوْمِ ٱلدِّينِ", "1:5": "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ", "1:6": "ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ", "1:7": "صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ", "112:1": "قُلْ هُوَ ٱللَّهُ أَحَدٌ", "112:2": "ٱللَّهُ ٱلصَّمَدُ", "112:3": "لَمْ يَلِدْ وَلَمْ يُولَدْ", "112:4": "وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ", "113:1": "قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ", "113:2": "مِن شَرِّ مَا خَلَقَ", "113:3": "وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ", "113:4": "وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلْعُقَدِ", "113:5": "وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ", "114:1": "قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ", "114:2": "مَلِكِ ٱلنَّاسِ", "114:3": "إِلَٰهِ ٱلنَّاسِ", "114:4": "مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ", "114:5": "ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ", "114:6": "مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ"};
const pad=(n,l)=>String(n).padStart(l,'0');
const dig=s=>Number(String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,''));
const isEn=()=>document.documentElement.lang==='en';
const L=(a,e)=>isEn()?e:a;
const rec=()=>RECS.find(r=>r.id===localStorage.getItem(KEY))||RECS[5];
let audio=new Audio();audio.preload='auto';window.atPlayer={audio,state:()=>st};
let st={list:null,i:0,active:false,T:null,fromRuq:false};
let gen=0;
const cache={};
const surahUrl=(r,s)=>r.base+pad(s,3)+'.mp3';
/* Normalize the timing list to {ayah:{s,e}} in seconds. Some recordings carry an intro segment numbered 0;
   some (e.g. Al-Husary's Al-Fatiha) count the basmalah as 0 and shift the rest, detected by count/max. */
function normTiming(j,n){if(!Array.isArray(j)||!j.length)return null;
 const by={};for(const x of j){const a=Number(x.ayah);if(a>=1&&a<=n&&!by[a])by[a]={s:x.start_time/1000,e:x.end_time/1000}};
 let ok=true;for(let a=1;a<=n;a++)if(!by[a]){ok=false;break}
 if(ok)return by;
 const nums=j.map(x=>Number(x.ayah));
 if(j.length===n&&Math.min.apply(null,nums)===0&&Math.max.apply(null,nums)===n-1){const out={};for(const x of j)out[Number(x.ayah)+1]={s:x.start_time/1000,e:x.end_time/1000};return out}
 return null}
async function timings(r,s){const k=r.id+':'+s;if(k in cache)return cache[k];let out=null;
 try{const j=await (await fetch('https://www.mp3quran.net/api/v3/ayat_timing?read='+r.read+'&surah='+s)).json();out=normTiming(j,AC[s-1])}catch(e){}
 cache[k]=out;return out}
function setStatus(t){document.querySelectorAll('.at-status').forEach(e=>e.textContent=t)}
function mark(){document.querySelectorAll('.at-playing').forEach(e=>e.classList.remove('at-playing'));document.querySelectorAll('.at-ruq-now').forEach(e=>e.classList.remove('at-ruq-now'));if(!st.active)return;const it=st.list[st.i];if(!it)return;
 const sel=document.querySelector('.qr-surah.qr-selected .qr-number');const cur=sel?dig(sel.textContent):0;
 if(cur===it.s){const v=document.querySelectorAll('.qr-verses .qr-verse')[it.a-1];if(v){v.classList.add('at-playing');if(!st.fromRuq)v.scrollIntoView({block:'center',behavior:document.documentElement.dataset.motion==='off'?'instant':'smooth'})}}
 const n=document.querySelector('[data-ruq="'+it.s+':'+it.a+'"]');if(n)n.classList.add('at-ruq-now')}
function stop(msg){gen++;document.querySelectorAll('.at-full').forEach(x=>x.remove());st.active=false;audio.pause();audio.onended=audio.ontimeupdate=null;mark();setStatus(msg||'')}
/* Split an ordered ayah list into runs of consecutive ayahs inside one surah; each run plays from the same continuous file. */
function segmentsOf(list,i0){const seg=[];for(let k=i0;k<list.length;k++){const it=list[k];const last=seg[seg.length-1];
 if(last&&last.s===it.s&&it.a===last.to+1)last.to=it.a;else seg.push({s:it.s,from:it.a,to:it.a,idx0:k})}return seg}
async function playSeg(k,g){
 if(g!==gen||!st.active)return;
 if(k>=st.segs.length){
  const last=st.list&&st.list[st.list.length-1];
  if(st.fromListen&&autoNext()&&last&&last.s<114&&last.a===AC[last.s-1]){
   const ns=last.s+1;st.list=surahList(ns,1);st.i=0;st.segs=segmentsOf(st.list,0);st.segK=0;st.T=null;
   const sel=document.querySelector('.at-surah-sel');if(sel&&Number(sel.value)===last.s)sel.value=ns;
   playSeg(0,g);return}
  if(st.fromListen&&autoNext()&&last&&last.s===114&&last.a===AC[113]){stop(L('انتهى المصحف كاملًا. تقبّل الله منك.','The whole Quran has finished. May Allah accept it from you.'));return}
  stop(L('انتهت التلاوة','Recitation finished'));return}
 st.segK=k;const seg=st.segs[k],r=rec();st.i=seg.idx0;mark();
 audio.onended=audio.ontimeupdate=null;
 setStatus(L('تلاوة ','Reciting ')+L(r.ar,r.en)+' · '+st.list[seg.idx0].s+':'+st.list[seg.idx0].a);
 const T=await timings(r,seg.s);if(g!==gen||!st.active)return;
 st.T=T;
 const url=surahUrl(r,seg.s);
 const seek=(T&&seg.from>1)?T[seg.from].s:0;
 const endAt=T?T[seg.to].e:null;
 if(audio.dataset.cur!==url){audio.src=url;audio.dataset.cur=url}
 const begin=()=>{if(g!==gen||!st.active)return;
  try{if(seek>0&&isFinite(audio.duration)&&audio.duration>seek)audio.currentTime=seek}catch(e){}
  audio.play().catch(()=>{if(g===gen&&st.active)stop(L('تعذر تشغيل الصوت. تأكد من الإنترنت ثم اضغط التشغيل مرة أخرى.','Could not play audio. Check your connection and tap play again.'))})};
 if(audio.readyState>=1)begin();else audio.addEventListener('loadedmetadata',begin,{once:true});
 if(T){
  audio.ontimeupdate=()=>{if(g!==gen||!st.active)return;const t=audio.currentTime;
   if(endAt!=null&&t>=endAt-0.2){playSeg(k+1,g);return}
   for(let a=seg.from;a<=seg.to;a++){const w=T[a];if(w&&t>=w.s&&t<w.e){const idx=seg.idx0+(a-seg.from);if(idx!==st.i){st.i=idx;mark();setStatus(L('تلاوة ','Reciting ')+L(r.ar,r.en)+' · '+seg.s+':'+a)}break}}};
 }else{
  setStatus(L('تلاوة ','Reciting ')+L(r.ar,r.en)+L(' · السورة كاملة من بدايتها — مواضع الآيات غير متاحة لهذا القارئ.',' · the whole surah from its start — ayah positions unavailable for this reciter.'))}
 audio.onended=()=>{if(g===gen&&st.active)playSeg(k+1,g)};
}
function startFrom(list,i,fromRuq){stop();st={list,i,active:true,fromRuq:!!fromRuq,T:null,segs:segmentsOf(list,i),segK:0};playSeg(0,gen)}
function surahList(s,from){const out=[];for(let a=from;a<=AC[s-1];a++)out.push({s,a});return out}
function selectedSurah(){const sel=document.querySelector('.qr-surah.qr-selected .qr-number');return sel?dig(sel.textContent):0}

/* Reader: intercept the existing listen buttons so they use the chosen reciter and continue to the end of the surah. */
document.addEventListener('click',e=>{
 const b=e.target.closest('.qr-verse-controls .file-button');if(!b||!/^استماع/.test(b.textContent.trim()))return;
 const sel=document.querySelector('.qr-surah.qr-selected .qr-number');if(!sel)return;
 e.preventDefault();e.stopImmediatePropagation();
 const s=dig(sel.textContent),a=dig(b.textContent);
 if(st.active&&!st.fromRuq&&st.list[st.i]&&st.list[st.i].s===s&&st.list[st.i].a===a){stop(L('تم الإيقاف','Stopped'));return}
 startFrom(surahList(s,a),0,false)},true);

function recNorm(s){return String(s||'').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim().toLowerCase()}
function recSelect(){const wrap=document.createElement('div');wrap.className='at-rec-pick';
 const inp=document.createElement('input');inp.type='search';inp.className='at-rec-search';inp.placeholder=L('ابحث عن قارئ…','Search a reciter…');inp.setAttribute('aria-label',L('بحث في أسماء القراء','Search reciter names'));
 const sel=document.createElement('select');sel.className='at-reciter';sel.setAttribute('aria-label','القارئ');
 const fill=q=>{const cur=sel.value||rec().id;const qq=recNorm(q);sel.textContent='';let n=0;
  for(const r of RECS){if(qq&&!(recNorm(r.ar).includes(qq)||recNorm(r.en).includes(qq)))continue;const o=document.createElement('option');o.value=r.id;o.textContent=L(r.ar,r.en);sel.append(o);n++}
  if(!n){const o=document.createElement('option');o.value='';o.textContent=L('مفيش قارئ بالاسم ده','No reciter with that name');sel.append(o)}
  if([...sel.options].some(o=>o.value===cur))sel.value=cur};
 fill('');sel.value=rec().id;
 inp.addEventListener('input',()=>fill(inp.value));
 sel.addEventListener('change',()=>{if(!sel.value)return;localStorage.setItem(KEY,sel.value);document.querySelectorAll('.at-reciter:not(.at-surah-sel)').forEach(x=>{if([...x.options].some(o=>o.value===sel.value))x.value=sel.value});if(st.active){const l=st.list,i=st.i,f=st.fromRuq,fl=st.fromListen;startFrom(l,i,f);if(fl)st.fromListen=true}});
 wrap.append(inp,sel);return wrap}
/* Download the whole surah as one MP3 with the chosen reciter. mp3quran's CDN allows cross-origin fetches, so the browser saves a real file. */
let dlBusy=false;
async function downloadSurah(btn,s0,nm0){
 if(dlBusy)return;
 const s=s0||selectedSurah();if(!s){setStatus(L('اختر السورة من الفهرس أولًا.','Choose a surah from the index first.'));return}
 const r=rec(),url=surahUrl(r,s);
 let base;
 if(s0&&nm0)base=L('سورة ','Surah ')+nm0+' - '+L(r.ar,r.en);
 else{const h=document.querySelector('.qr-reader-head h2');base=((h?h.textContent.trim():'')||L('سورة','Surah')+' '+s)+' - '+L(r.ar,r.en)}
 const name=base.replace(/[\\/:*?"<>|]/g,'')+'.mp3';
 dlBusy=true;const old=btn.textContent;btn.disabled=true;
 const ctl=new AbortController();let stallT;
 const arm=()=>{clearTimeout(stallT);stallT=setTimeout(()=>ctl.abort(),30000)};
 try{
  arm();const res=await fetch(url,{signal:ctl.signal});if(!res.ok)throw new Error('http');
  const total=Number(res.headers.get('content-length'))||0;let blob;
  if(res.body&&res.body.getReader){const rd=res.body.getReader(),parts=[];let got=0;
   for(;;){const x=await rd.read();if(x.done)break;parts.push(x.value);got+=x.value.length;arm();
    btn.textContent=L('جارٍ التحميل… ','Downloading… ')+Math.floor(got/1048576)+(total?'/'+Math.ceil(total/1048576):'')+L(' م.ب',' MB')}
   blob=new Blob(parts,{type:'audio/mpeg'});
  }else blob=await res.blob();
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  setStatus(L('تم تنزيل ','Downloaded ')+name);
 }catch(e){
  if(ctl.signal.aborted)setStatus(L('توقف التنزيل لبطء الاتصال. جرّب مرة أخرى عندما تكون الشبكة أفضل.','Download stalled on a slow connection. Try again when the network is better.'));
  else{setStatus(L('تعذر التنزيل المباشر؛ فُتح الملف في تبويب جديد، احفظه من قائمة المتصفح.','Direct download failed; the file opened in a new tab, save it from the browser menu.'));
   window.open(url,'_blank','noopener')}
 }finally{clearTimeout(stallT);dlBusy=false;btn.disabled=false;btn.textContent=old}}

function enhanceAudio(){const box=document.querySelector('.qr-audio');if(!box||box.querySelector('.at-reciter'))return;
 const strong=box.querySelector('strong');if(strong)strong.textContent=L('اختر القارئ','Choose reciter');
 const p=box.querySelector('.site-caption');if(p)p.textContent=L('اضغط «تشغيل السورة كاملة» واستمع من غير توقف بين الآيات، أو «استماع» بجوار أي آية لتبدأ منها وتكمل السورة. التشغيل يحتاج إنترنت، وزر التحميل يحفظ السورة على جهازك.','Tap "Play the whole surah" to listen without pauses between verses, or "listen" beside any ayah to start there and continue to the end. Playback needs internet; the download button saves the surah to your device.');
 const chk=box.querySelector('.qr-check');if(chk)chk.style.display='none';
 const row=document.createElement('div');row.className='at-audio-row';row.append(recSelect());
 const play=document.createElement('button');play.type='button';play.className='file-button';play.textContent=L('تشغيل السورة كاملة','Play the whole surah');
 play.onclick=()=>{const s=selectedSurah();if(s)startFrom(surahList(s,1),0,false)};row.append(play);
 const dlb=document.createElement('button');dlb.type='button';dlb.className='file-button';dlb.textContent=L('تحميل السورة','Download surah');
 dlb.onclick=()=>downloadSurah(dlb);row.append(dlb);
 const stp=document.createElement('button');stp.type='button';stp.className='file-button';stp.textContent=L('إيقاف','Stop');stp.onclick=()=>stop(L('تم الإيقاف','Stopped'));row.append(stp);
 const status=document.createElement('p');status.className='at-status site-caption';status.setAttribute('aria-live','polite');const cr=document.createElement('p');cr.className='site-caption';cr.append(document.createTextNode(L('الصوت يُبث ويُنزَّل من ','Audio streams and downloads from ')));const cra=document.createElement('a');cra.textContent='mp3quran.net';cra.href='https://www.mp3quran.net/';cra.target='_blank';cra.rel='noopener noreferrer';cr.append(cra);box.append(row,status,cr)}

/* Standalone listen & download: pick reciter and surah without opening the reading page */
function listenSection(){const sec=document.createElement('section');sec.id='px-listen';sec.className='platform-contact at-listen';sec.dataset.sectionHidden='true';
 const h=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x};
 sec.append(h('h2','platform-section-heading',L('الاستماع والتحميل','Listen and download')));
 sec.append(h('p','site-caption',L('اختر القارئ والسورة واستمع لها كاملة من غير توقف بين الآيات، أو نزّلها MP3 على جهازك، من غير ما تفتح صفحة القراءة. التشغيل والتحميل يحتاجان إنترنت.','Choose a reciter and a surah, listen to it in full without pauses between verses, or download it as MP3, without opening the reading page. Playback and download need internet.')));
 const row=h('div','at-audio-row');row.append(recSelect());
 const ss=document.createElement('select');ss.className='at-reciter at-surah-sel';ss.setAttribute('aria-label',L('السورة','Surah'));
 SURAHS.forEach((x,i)=>{const o=document.createElement('option');o.value=i+1;o.textContent=isEn()?((i+1)+'. '+x.e):('سورة '+x.n);ss.append(o)});
 row.append(ss);
 const play=h('button','file-button',L('تشغيل السورة كاملة','Play the whole surah'));play.type='button';
 play.onclick=()=>{startFrom(surahList(Number(ss.value),1),0,false);st.fromListen=true};row.append(play);
 const dl=h('button','file-button',L('تحميل السورة','Download surah'));dl.type='button';
 dl.onclick=()=>downloadSurah(dl,Number(ss.value),SURAHS[Number(ss.value)-1].n);row.append(dl);
 const stp=h('button','file-button',L('إيقاف','Stop'));stp.type='button';stp.onclick=()=>stop(L('تم الإيقاف','Stopped'));row.append(stp);
 sec.append(row);
 const lab=h('label','site-caption at-autonext');const cb=document.createElement('input');cb.type='checkbox';cb.checked=autoNext();cb.id='at-autonext';cb.addEventListener('change',()=>{try{localStorage.setItem(NKEY,cb.checked?'1':'0')}catch(e){}});lab.append(cb,document.createTextNode(' '+L('متابعة المصحف تلقائيًا: لما تنتهي السورة تبدأ التي بعدها بنفس القارئ حتى سورة الناس','Continue through the Quran: when a surah ends, the next one starts with the same reciter, until An-Naas')));sec.append(lab);
 const stp2=h('p','at-status site-caption');stp2.setAttribute('aria-live','polite');sec.append(stp2);
 const cr=h('p','site-caption');cr.append(document.createTextNode(L('الصوت يُبث ويُنزَّل من ','Audio streams and downloads from ')));
 const ra=h('a',null,'mp3quran.net');ra.href='https://www.mp3quran.net/';ra.target='_blank';ra.rel='noopener noreferrer';
 cr.append(ra,document.createTextNode(L(' وحقوقها لأصحابها.','; rights belong to their owners.')));sec.append(cr);
 return sec}
function routeListen(){const nav=document.getElementById('platform-navigation');const main=document.querySelector('main.site-card');if(!nav||!main||!document.getElementById('site-contact'))return;
 if(!document.getElementById('px-listen')){const sec=listenSection();const f=main.querySelector('.site-footer');if(f)main.insertBefore(sec,f);else main.append(sec);
  const a=document.createElement('a');a.href='#/listen';a.id='nav-listen';a.innerHTML='<span class="platform-nav-icon" aria-hidden="true">♫</span><span class="platform-nav-label">'+L('الاستماع','Listen')+'<small>'+L('قارئ وسورة من غير فتح المصحف','Reciter and surah, no mushaf page')+'</small></span>';nav.append(a)}
 const on=location.hash==='#/listen';const sec=document.getElementById('px-listen');
 if(sec&&sec.dataset.sectionHidden!==String(!on))sec.dataset.sectionHidden=String(!on);
 const hide=(sel)=>{const el=document.querySelector(sel);if(el&&on&&el.dataset.sectionHidden!=='true')el.dataset.sectionHidden='true'};
 if(on){hide('.qr-site-search');hide('.qr-sources');
  document.querySelectorAll('.qr-enter').forEach(e=>{e.dataset.sectionHidden='true'});
  document.body.dataset.page='listen'}else{document.querySelectorAll('.qr-enter[data-section-hidden=true]').forEach(e=>{if(document.body.dataset.page==='mushaf')delete e.dataset.sectionHidden})}
 const n=document.getElementById('nav-listen');if(n)n.setAttribute('aria-current',on?'page':'false');
 if(on&&lastL!==location.hash){lastL=location.hash;requestAnimationFrame(()=>sec&&sec.scrollIntoView({block:'start',behavior:'instant'}))}if(!on)lastL=''}
let lastL='';

/* Ruqyah section */
const RUQ=[
 {t:['الفاتحة','Al-Fatiha'],ay:[[1,1],[1,7]],n:['سورة الفاتحة، وهي أصل ما يُقرأ في الرقية؛ ثبت في الصحيحين (البخاري ٥٧٣٦، مسلم ٢٢٠١) قصة الرجل الذي رقى لديغًا بالفاتحة فأُقرّ على ذلك.','Al-Fatiha is recited in ruqyah; the authentic narration of a man who recited it over a person stung by a scorpion is in Bukhari and Muslim.']},
 {t:['آية الكرسي','Ayat al-Kursi'],ay:[[2,255,255]],n:['ثبت في صحيح البخاري (٢٣١١) أن من قرأها عند النوم لم يزل عليه من الله حافظ ولا يقربه شيطان حتى يصبح.','Bukhari reports that whoever recites it at bedtime keeps a protector from Allah and no devil approaches until morning.']},
 {t:['خواتيم سورة البقرة','Last two verses of Al-Baqarah'],ay:[[2,285,286]],n:['ثبت في الصحيحين (البخاري ٥٠٠٩): «من قرأ بالآيتين من آخر سورة البقرة في ليلة كفتاه».','Bukhari 5009 and Muslim: whoever recites the two verses at the end of Al-Baqarah at night, they suffice him.']},
 {t:['الإخلاص والمعوذتان','Al-Ikhlas, Al-Falaq and An-Nas'],ay:[[112,1,4],[113,1,5],[114,1,6]],n:['ثبت في صحيح البخاري (٥٠١٦) عن عائشة رضي الله عنها أن النبي ﷺ كان إذا اشتكى قرأ على نفسه بالمعوذات ونفث.','Bukhari (Aisha): when the Prophet fell ill he recited the mu\u2019awwidhat over himself and blew lightly.']}
];
const DUA=[
 {a:'بِاسْمِ اللَّهِ أَرْقِيكَ مِنْ كُلِّ شَىْءٍ يُؤْذِيكَ مِنْ شَرِّ كُلِّ نَفْسٍ أَوْ عَيْنِ حَاسِدٍ اللَّهُ يَشْفِيكَ بِاسْمِ اللَّهِ أَرْقِيكَ',e:'Jibril\u2019s ruqyah for the Prophet',src:'رواه مسلم عن أبي سعيد الخدري رضي الله عنه',url:'https://sunnah.com/muslim:2186',cnt:''},
 {a:'اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَاسَ، اشْفِهِ وَأَنْتَ الشَّافِي، لاَ شِفَاءَ إِلاَّ شِفَاؤُكَ، شِفَاءً لاَ يُغَادِرُ سَقَمًا',e:'Dua for the sick, with the right hand over them',src:'رواه البخاري عن عائشة رضي الله عنها',url:'https://sunnah.com/bukhari:5743',cnt:''},
 {a:'بِاسْمِ اللَّهِ',e:'Hand on the place of pain: say Bismillah',src:'رواه مسلم عن عثمان بن أبي العاص رضي الله عنه',url:'https://sunnah.com/muslim:2202',cnt:'٣ مرات'},
 {a:'أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ',e:'Then seek refuge in Allah',src:'رواه مسلم عن عثمان بن أبي العاص رضي الله عنه',url:'https://sunnah.com/muslim:2202',cnt:'٧ مرات'},
 {a:'أَسْأَلُ اللَّهَ الْعَظِيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفِيَكَ',e:'When visiting the sick',src:'رواه أبو داود والترمذي عن ابن عباس رضي الله عنهما، وصححه الألباني',url:'https://sunnah.com/abudawud:3106',cnt:'٧ مرات'},
 {a:'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',e:'On stopping at a new place',src:'رواه مسلم عن خولة بنت حكيم رضي الله عنها',url:'https://sunnah.com/muslim:2708',cnt:''}
];
function ruqSection(){const sec=document.createElement('section');sec.id='px-ruqyah';sec.className='platform-contact at-ruq';sec.dataset.sectionHidden='true';
 const h=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x};
 sec.append(h('h2','platform-section-heading',L('الرقية الشرعية','Ruqyah (Quran and authentic supplications)')));
 sec.append(h('p','site-caption',L('نصوص من القرآن والسنة الصحيحة فقط، مع المصدر. القراءة سبب وتعبّد، والشفاء بيد الله، ولا تغني عن مراجعة الطبيب. لا نضيف أعدادًا أو طقوسًا غير واردة.','Quran and authentic Sunnah only, each with its source. Recitation is worship and a means; healing is from Allah and does not replace seeing a doctor. No counts or rituals are added beyond what is reported.')));
 const bar=h('div','at-audio-row');bar.append(h('span','site-caption',L('القارئ:','Reciter:')),recSelect());
 const all=h('button','file-button',L('استماع لكل القراءات بالتتابع','Play all recitations in order'));all.type='button';
 const seq=[];for(const g of RUQ)for(const [s,f,t] of g.ay){const to=t||f;for(let a=f;a<=to;a++)seq.push({s,a})}
 /* ay entries: [s,from,to?]; Fatiha entry is [1,1],[1,7] meaning ayah 1 and ayah 7: expand fully */
 const full=[];for(let a=1;a<=7;a++)full.push({s:1,a});
 const real=[...full,...seq.filter(x=>x.s!==1)];
 all.onclick=()=>startFrom(real,0,true);bar.append(all);
 const stp=h('button','file-button',L('إيقاف','Stop'));stp.type='button';stp.onclick=()=>stop(L('تم الإيقاف','Stopped'));bar.append(stp);sec.append(bar,h('p','at-status site-caption'));
 sec.lastChild.setAttribute('aria-live','polite');
 for(const g of RUQ){const card=h('article','at-ruq-card');card.append(h('h3',null,L(g.t[0],g.t[1])));
  const list=[];for(const [s,f,t] of g.ay){if(s===1){for(let a=1;a<=7;a++)list.push({s,a});break}const to=t||f;for(let a=f;a<=to;a++)list.push({s,a})}
  const body=h('p','at-ruq-text');for(const it of list){const sp=h('span','at-ruq-ayah',TXT[it.s+':'+it.a]+' ﴿'+it.a+'﴾ ');sp.dataset.ruq=it.s+':'+it.a;body.append(sp)}
  card.append(body);card.append(h('p','site-caption',L(g.n[0],g.n[1])));
  const pb=h('button','file-button',L('استماع','Listen'));pb.type='button';pb.onclick=()=>startFrom(list,0,true);card.append(pb);sec.append(card)}
 const dh=h('h3','platform-section-heading',L('أدعية ثابتة من السنة','Reported supplications'));sec.append(dh);
 for(const d of DUA){const c=h('article','at-ruq-card');c.append(h('p','at-ruq-text',d.a));if(d.cnt)c.append(h('p','site-caption',L('العدد الوارد: ','Reported count: ')+d.cnt));const sp=h('p','site-caption',d.src+' · ');const al=h('a',null,'sunnah.com');al.href=d.url;al.target='_blank';al.rel='noopener noreferrer';sp.append(al);c.append(sp);sec.append(c)}
 const cr=h('p','site-caption',L('الصوت يُبث مباشرة من ','Audio streams live from '));const ra=h('a',null,'mp3quran.net');ra.href='https://www.mp3quran.net/';ra.target='_blank';ra.rel='noopener noreferrer';cr.append(ra,document.createTextNode(L(' وحقوقها لأصحابها.','; rights belong to their owners.')));sec.append(cr);
 sec.append(h('p','site-caption',L('نصوص الأدعية منقولة من متون الأحاديث المذكورة. القرآن مأخوذ بالرسم العثماني. التلاوة الصوتية من مصادر خارجية وتحتاج إلى الإنترنت. الأدعية الستة مكتوبة وتقرأها بنفسك؛ الصوت هنا للآيات بس، لأننا لا نضيف تسجيلًا غير موثق.','Supplication wording is copied from the hadith texts cited. Quran text is Uthmani script. Recitation audio comes from external sources and needs internet. The six supplications are written for you to read yourself; the audio covers the verses only, because no unverified recording is added.')));
 return sec}
function routeRuq(){const nav=document.getElementById('platform-navigation');const main=document.querySelector('main.site-card');if(!nav||!main||!document.getElementById('site-contact'))return;
 if(!document.getElementById('px-ruqyah')){main.append(ruqSection());
  const a=document.createElement('a');a.href='#/ruqyah';a.id='nav-ruqyah';a.innerHTML='<span class="platform-nav-icon" aria-hidden="true">❖</span><span class="platform-nav-label">'+L('الرقية','Ruqyah')+'<small>'+L('قرآن وأدعية ثابتة بالصوت','Quran and reported duas with audio')+'</small></span>';nav.append(a)}
 const on=location.hash==='#/ruqyah';const sec=document.getElementById('px-ruqyah');
 if(sec&&sec.dataset.sectionHidden!==String(!on))sec.dataset.sectionHidden=String(!on);
 const hide=(sel)=>{const el=document.querySelector(sel);if(el&&on&&el.dataset.sectionHidden!=='true')el.dataset.sectionHidden='true'};
 if(on){hide('.qr-site-search');hide('.qr-sources');
  document.querySelectorAll('.qr-enter').forEach(e=>{e.dataset.sectionHidden='true'});
  document.body.dataset.page='ruqyah'}else{document.querySelectorAll('.qr-enter[data-section-hidden=true]').forEach(e=>{if(document.body.dataset.page==='mushaf')delete e.dataset.sectionHidden})}
 const n=document.getElementById('nav-ruqyah');if(n)n.setAttribute('aria-current',on?'page':'false');
 if(on&&last!==location.hash){last=location.hash;requestAnimationFrame(()=>sec&&sec.scrollIntoView({block:'start',behavior:'instant'}))}if(!on)last=''}
let last='';

/* Version badge and update button. Clears only this app's offline cache and service worker, never personal data. */
function badge(){const f=document.querySelector('.site-footer');if(!f||document.getElementById('at-version'))return;
 const d=document.createElement('p');d.id='at-version';d.className='site-caption at-version';
 d.append(document.createTextNode(L('الإصدار ','Version ')+VERSION+' · '));
 const b=document.createElement('button');b.type='button';b.className='file-button';b.textContent=L('تحديث الموقع الآن','Update the site now');
 b.onclick=async()=>{b.disabled=true;b.textContent=L('جارٍ التحديث…','Updating…');try{const rs=await navigator.serviceWorker.getRegistrations();await Promise.all(rs.map(r=>r.unregister()));const ks=await caches.keys();await Promise.all(ks.filter(k=>k.startsWith('quran-kareem-offline-')).map(k=>caches.delete(k)))}catch(e){}
  location.replace(location.pathname+'?fresh='+Date.now()+location.hash)};
 const note=document.createElement('span');note.textContent=' '+L('(علاماتك وملاحظاتك ومفضلتك لا تُمسح)','(your bookmark, notes and favourites are kept)');d.append(b,note);f.append(d)}
window.atPlayList=(list,fromRuq)=>startFrom(list,0,!!fromRuq);window.atStop=()=>stop('');
const css=document.createElement('style');css.textContent='.at-rec-pick{display:flex;flex-direction:column;gap:6px;min-width:200px;max-width:100%}.at-rec-search{min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;font-size:13px}.at-autonext{display:flex;gap:8px;align-items:center;cursor:pointer;margin:6px 0}.at-autonext input{width:20px;height:20px;accent-color:#c9a24a;flex:none}.platform-mushaf .qr-audio{display:block!important}.at-audio-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:10px 0}.at-reciter{min-height:44px;padding:8px 12px;border-radius:12px;border:1px solid currentColor;background:transparent;color:inherit;font:inherit;max-width:100%}.at-playing{outline:3px solid var(--platform-green,#0a6b55);outline-offset:4px;border-radius:12px}.at-ruq-card{margin:14px 0;padding:16px;border:1px solid rgba(127,127,127,.35);border-radius:16px}.at-ruq-text{font-family:Amiri,serif;font-size:1.5rem;line-height:2.3;direction:rtl;text-align:right}.at-ruq-now{background:rgba(10,107,85,.18);border-radius:8px}.at-version{margin-top:14px}.at-ruq-card h3{margin:0 0 8px}@media(max-width:700px){.qr-nav{grid-template-columns:repeat(2,minmax(0,1fr))}}';document.head.append(css);
function tick(){try{enhanceAudio();routeRuq();routeListen();badge()}catch(e){}}
new MutationObserver(tick).observe(document.body,{childList:true,subtree:true});addEventListener('hashchange',()=>{tick();if(location.hash!=='#/ruqyah'&&st.fromRuq&&st.active)stop('')});tick();
})();

/* ---------- custom dhikr: the user writes his own dhikr and picks a target ---------- */
(()=>{
 if(window.__atCustomDhikr)return;window.__atCustomDhikr=1;
 const KEY='at.custom.dhikr.v1';
 const en=()=>document.documentElement.lang==='en';
 const T=(a,e)=>en()?e:a;
 const ar=n=>String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
 const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
 const save=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};
 function build(){
  const sec=document.getElementById('px-tasbih');if(!sec)return;
  const host=sec.querySelector('.px-tasbih')||sec;
  if(!host||document.getElementById('at-custom-dhikr'))return;
  const st=read();
  const box=document.createElement('div');box.id='at-custom-dhikr';box.className='at-custom';
  const h=document.createElement('h3');h.className='at-custom-title';h.textContent=T('ذكرك الخاص','Your own dhikr');
  const note=document.createElement('p');note.className='at-custom-note';note.textContent=T('اكتب أي ذكر تحبه، واختار الهدف اللي تحبه، وعدّاد خاص بيه لوحده. الذكر والهدف بيتحفظوا على جهازك، والذكر الأصلي فوق ما اتغيرش.','Write any dhikr you like, pick your own target, and it gets its own counter. Your dhikr and target are saved on this device; the presets above are untouched.');
  const f1=document.createElement('div');f1.className='at-custom-field';
  const l1=document.createElement('label');l1.setAttribute('for','at-cd-text');l1.textContent=T('الذكر','Dhikr');
  const inp=document.createElement('input');inp.id='at-cd-text';inp.type='text';inp.maxLength=160;inp.placeholder=T('اكتب الذكر هنا…','Type your dhikr here…');inp.value=st.text||'';
  f1.append(l1,inp);
  const f2=document.createElement('div');f2.className='at-custom-field';
  const l2=document.createElement('label');l2.setAttribute('for','at-cd-target');l2.textContent=T('الهدف','Target');
  const tgt=document.createElement('input');tgt.id='at-cd-target';tgt.type='number';tgt.min='1';tgt.max='100000';tgt.inputMode='numeric';tgt.value=String(st.target||33);
  f2.append(l2,tgt);
  const btn=document.createElement('button');btn.type='button';btn.className='at-cd-btn';
  const cnt=document.createElement('span');cnt.className='at-cd-count';
  const lbl=document.createElement('span');lbl.textContent=T('سبّح','Count');
  btn.append(cnt,lbl);
  const msg=document.createElement('p');msg.className='at-cd-msg';
  const reset=document.createElement('button');reset.type='button';reset.className='at-cd-reset';reset.textContent=T('تصفير العدّاد','Reset the counter');
  box.append(h,note,f1,f2,btn,msg,reset);
  host.append(box);
  let count=st.count||0;
  const target=()=>{const n=parseInt(tgt.value,10);return (isFinite(n)&&n>0)?n:33};
  const paint=()=>{
   cnt.textContent=ar(count)+' / '+ar(target());
   const hit=count>=target();
   btn.classList.toggle('done',hit);
   msg.classList.toggle('done',hit);
   msg.textContent=hit?T('تمّ، وصلت للهدف: '+ar(count)+' ✔','Done, you reached the target: '+ar(count)+' ✔'):'';
  };
  btn.addEventListener('click',()=>{
   count+=1;
   if(count===target()&&navigator.vibrate)try{navigator.vibrate(180)}catch(e){}
   save({text:inp.value.trim(),target:target(),count});paint();
  });
  inp.addEventListener('input',()=>{save({text:inp.value.trim(),target:target(),count});});
  tgt.addEventListener('input',()=>{save({text:inp.value.trim(),target:target(),count});paint()});
  reset.addEventListener('click',()=>{count=0;save({text:inp.value.trim(),target:target(),count:0});paint()});
  paint();
 }
 const boot=()=>{try{build()}catch(e){}};
 try{new MutationObserver(boot).observe(document.body,{childList:true,subtree:true})}catch(e){}
 document.addEventListener('hashchange',boot);setTimeout(boot,600);setTimeout(boot,2200);boot();
})();
