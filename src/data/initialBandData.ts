import {
  BandMember,
  BandProfile,
  DocumentationPhoto,
  FinanceEntry,
  GearItem,
  ScheduleEvent,
  Setlist,
  Song,
  VideoItem,
} from '../types/band';

export const HERO_STUDIO_IMAGE = '/src/assets/images/regenerated_image_1795762918983.png';

export const INITIAL_AGENDA_POSTER =
  '/assets/aistudio/Tasyakuran_Khitan_Ananda_Revan_ec2cf10f.jpg';

export const INITIAL_UPLOADED_PHOTOS: string[] = [
  '/assets/aistudio/4_d43d0b9d.png',
  '/assets/aistudio/3_d76280c7.png',
  '/assets/aistudio/2_3e41600c.png',
  '/assets/aistudio/1_02fba840.png',
  '/src/assets/images/regenerated_image_1795762918983.png',
];

export const INITIAL_BAND_PROFILE: BandProfile = {
  name: 'Amanah Band',
  genre: 'Indie Pop / Religi',
  city: 'Tambun Utara',
  basecamp: 'Grand Permata Residence Blok M7 No.36\nSriamur - Tambun Utara\nKab. Bekasi',
  slogan: 'Alunan Melodi Autentik, Nuansa Akhlak & Hati',
  formedYear: 2025,
};

export const INITIAL_MEMBERS: BandMember[] = [
  {
    id: 'm1',
    name: 'Ponco Hadi Mulyono',
    role: 'Guitarist/Song Writer',
    instrument: 'Guitar',
    phone: '0812-1895-4746',
    status: 'active',
    splitPct: 0,
    avatarUrl: '/assets/aistudio/2_3e41600c.png',
  },
  {
    id: 'm2',
    name: 'Arif Pratama Putra',
    role: 'Drummer',
    instrument: 'Drum',
    phone: '0895-1818-9491',
    status: 'active',
    splitPct: 0,
    avatarUrl: '/assets/aistudio/1_02fba840.png',
  },
  {
    id: 'm3',
    name: 'Asya Azizah',
    role: 'Vocalist',
    instrument: 'Vocal',
    phone: '0813-1125-2913',
    status: 'active',
    splitPct: 0,
    avatarUrl: '/assets/aistudio/3_d76280c7.png',
  },
  {
    id: 'm4',
    name: 'Budi Utama',
    role: 'Bassist',
    instrument: 'Bass',
    phone: '0813-7378-8476',
    status: 'active',
    splitPct: 0,
    avatarUrl: '/assets/aistudio/4_d43d0b9d.png',
  },
];

export const INITIAL_SONGS: Song[] = [
  {
    id: 's-maulana-ya-maulana',
    title: 'Sabyan - Maulana Ya Maulana',
    musicalKey: 'C Mayor',
    bpm: 124,
    durationSec: 281,
    readiness: 'practice',
    leadVocal: 'Asya Azizah',
    structure: `[Intro]
C F C F
C F G

[Verse]
C         F
Tidadadi didadam
C         F
 didadari didadam
C         F       G
 tidadadi didadam  tida..

C            F
Dengan kasih-Mu ya Robbi
C           F
berkahi hidup ini
C             F
dengan cinta-Mu ya Robbi
G             C
  damaikan mati ini

C           F
Saat salah ku melangkah
C             F
  gelap hati penuh dosa
C           F
  beriku jalan berarah
G          C
  temui-Mu di surga

C           F
  Terima sembah sujudku
C           F
  terimalah do'aku
C           F
  terima sembah sujudku
G
izinkan ku bertaubat

[Chorus]
C           F
Maulana ya maulana
C             F
  ya sami' du'ana
C             F
  maulana ya maulana
G             C
  ya sami' du'ana

C           F
Maulana ya maulana
C             F
  ya sami' du'ana
C             F
  maulana ya maulana
G             C
  ya sami' du'ana

[Intro]
C F G

[Verse]
C           F
Saat salah ku melangkah
C             F
  gelap hati penuh dosa
C           F
  beriku jalan berarah
G          C
  temui-Mu di surga

C           F
  Terima sembah sujudku
C           F
  terimalah do'aku
C           F
  terima sembah sujudku
G
izinkan ku bertaubat

C           F
Saat salah ku melangkah
C             F
  gelap hati penuh dosa
C           F
  beriku jalan berarah
G          C
  temui-Mu di surga

C           F
  Terima sembah sujudku
C           F
  terimalah do'aku
C           F
  terima sembah sujudku
G
izinkan ku bertaubat

[Chorus]
C           F
Maulana ya maulana
C             F
  ya sami' du'ana
C             F
  maulana ya maulana
G             C
  ya sami' du'ana

C           F
Maulana ya maulana
C             F
  ya sami' du'ana
C             F
  maulana ya maulana
G             C
  ya sami' du'ana

[Intro]
C  F  C  F
C  F  G
Am  Bb  C  D
Gm  D#  A

[Overtone]
D                  G
  Terima sembah sujudku
D                 G
  terimalah do'a ku
D                 G
  terima sembah sujudku
A
izinkan ku bertaubat

[Overtone]
D          G
Maulana ya maulana
D            G
  ya sami’duana
D          G
maulana ya maulana
D             G
  ya sami' du'ana

D          G
Maulana ya maulana
D            G
  ya sami’duana
D          G
maulana ya maulana
D             G
  ya sami' du'ana

D          G
Maulana ya maulana
D            G
  ya sami’duana
D          G
maulana ya maulana
D             G
  ya sami' du'ana

[Outro]
D G A`,
    notes: '',
    youtubeUrl: 'https://youtu.be/Ii1jvubIC8g?si=kX_4xnGehaAJkq8h',
  },
  {
    id: 's-kamu-yang-pertama',
    title: 'Geisha - Kamu Yang Pertama',
    musicalKey: 'G Mayor',
    bpm: 135,
    durationSec: 239,
    readiness: 'practice',
    leadVocal: 'Asya Azizah',
    structure: `Intro: G D Em C 2x

        G
Berawal dari cintaku pertama
       Em
Diawal ku jumpa
       C
Kamu benar membuatku tergila-gila
          D
Ke langit jadinya

        G
Kau pun kiriminkan seribu puisi cinta
           Em
Tak pernah ku duga
         C
Ku balas kamu dengan senyuman manja
          D
Kau hanya tertawa

       C
Malu-malu tapi mau Ku lihat sayang
         Bm
Tampak jelas di matamu
       Am
Lama-lama kau mendekat Ku lihat sayang
        D
Katakan cinta untukku

Reff:
                      G     C
Kamu memang yang pertama cinta
                   G       D
Menyentuh pipiku dengan manja
                      Em    C
Karena kamu yang ku rasa cinta
     G             D
Mendapatkan segalanya

          G
Kau mulai lagi dengan tingkah lakumu
        Em
Ku tersipu malu
          C
Kau titip salam lewat mentariku
         D
Berdegup jantungku

       C
Malu-malu tapi mau Ku lihat sayang
         Bm
Tampak jelas di matamu
       Am
Lama-lama kau mendekat Ku lihat sayang
        D
Katakan cinta untukku

Reff2:
                      G     C
Kamu memang yang pertama cinta
                    G       D
Memulai dengan senyuman manja
                      Em    C
Karena kamu yang ku rasa cinta
      G           D
Lebih dari segalanya cinta

Musik: C D Em D/F#

Reff:
                      G     C
Kamu memang yang pertama cinta
                   G       D
Menyentuh pipiku dengan manja
                      Em    C
Karena kamu yang ku rasa cinta
     G             D
Mendapatkan segalanya

Reff2:
                      G     C
Kamu memang yang pertama cinta
                    G       D
Memulai dengan senyuman manja
                      Em    C
Karena kamu yang ku rasa cinta
      G           D
Lebih dari segalanya

   G  C Am D
cinta
   G  C Am D  G
cinta`,
    notes: '',
    youtubeUrl: 'https://youtu.be/iFPzh8U_okE?si=3y1yZYdbHiYT5Fhs',
  },
  {
    id: 's-emang-dasar',
    title: 'Wali - Emang Dasar',
    musicalKey: 'C Mayor',
    bpm: 130,
    durationSec: 250,
    readiness: 'practice',
    leadVocal: 'Asya Azizah',
    structure: `[Intro] C Am F G (2x)

 C
Aku tahu kamu
       Am
Kamu seorang bajingan
 F
Aku tahu kamu
           G
Kau banyak jurus andalan
  C
Matamu stereo
        Am
Lihat kekiri kekanan
 F
Apalagi menawan
        G
Pasti bakal kebobolan

[Bridge]
  Em
Tapi ada satu hal
       Am
Yang harus kamu tahu
       Dm
Wanita juga tak mau
       E
Bila terus terus kau tipu

[Chorus]
  Am
Satu pasangan tak cukup
       Dm
Dua simpanan juga tak cukup
        G
Emang dasar ah Emang dasar
         C        E
Eh dasar Kamu Bajingan
  Am
Kamu mau apalagi
       Dm
Kamu mau yang gimana lagi
           G
Ah Emang dasar, Emang dasar
         C        E
Eh dasar Kamu Bajingan

[Interlude] Am G F G Em
            Am G F G D C B

[Bridge]
  Em
Tapi ada satu hal
       Am
Yang harus kamu tahu
       Dm
Wanita juga tak mau
       E
Bila terus terus kau tipu

[Chorus]
  Am
Satu pasangan tak cukup
       Dm
Dua simpanan juga tak cukup
        G
Emang dasar, Emang dasar
         C        E
Eh dasar Kamu Bajingan
  Am
Kamu mau apalagi
       Dm
Kamu mau yang gimana lagi
        G
Emang dasar, Emang dasar
         C        E
Eh dasar Kamu Bajingan

  Am
Satu Pasangan tak cukup
       Dm
Dua simpanan juga tak cukup
        G
Emang dasar, Emang dasar
         C        E
Eh dasar Kamu Bajingan

   Am             Dm
Uooo uooo wooo wooo
   G               C        E
Uooo uooo Eh Dasar Kamu Bajingan
   Am             Dm
Uooo uooo wooo wooo
   G               C        E
Uooo uooo Eh Dasar Kamu Bajingan
   Am             Dm
Uooo uooo wooo wooo
   G               C        E    Am
Uooo uooo Eh Dasar Kamu Bajingan`,
    notes: '',
    youtubeUrl: 'https://youtu.be/uQ7D4qp1VlM?si=eEPk1elMgkWgsy_B',
  },
  {
    id: 's-lelaki-cadangan',
    title: 'T2 - Lelaki Cadangan',
    musicalKey: 'D Minor',
    bpm: 112,
    durationSec: 291,
    readiness: 'practice',
    leadVocal: 'Asya Azizah',
    structure: `[Intro]
Am   E   Am   E
Am   E   Am   E
Am

[Verse]
Am                    Dm
Kutuliskan sebuah c’rita cinta segitiga
G                        C
Di mana akulah yang jadi peran utama
F                    Dm
Aku tak dapat membohongi segala rasa
E                     Am   E    Am
Aku mencintai dia dan di – ri – nya

[Verse]
Am                     Dm
Nanti pukul satu dia menemui aku
G                  C
Maka jangan kamu pasang wajah yang cemburu
F                       Dm
Nanti bila dia datang menemui aku
E                         Am  E    Am
Maka cepat-cepat kamu ngumpet du - lu

[Chorus]
Am                     Dm
Dan aku sudah pernah bilang
G                    C
Pacarku bukan cuma kamu saja
F            Dm
Ku mempunyai dua hati
E                     Am
Yang tak bisa untuk kutinggali  wooo wooo

[Chorus]
Am                     Dm
Dan aku sudah pernah bilang
G                   C
Janganlah kamu terlalu sayang
F                        Dm
Dan bila nanti kau menghilang
E                     Am   E     Am
Ku masih punya lelaki ca - da - ngan

[Interlude]
Am   E   Am   E   Am

[Verse]
Am                    Dm
Kutuliskan sebuah c’rita cinta segitiga
G                        C
Di mana akulah yang jadi peran utama
F                    Dm
Aku tak dapat membohongi segala rasa
E                     Am   E    Am
Aku mencintai dia dan di – ri – nya

[Verse]
Am                     Dm
Nanti pukul satu dia menemui aku
G                  C
Maka jangan kamu pasang wajah yang cemburu
F                       Dm
Nanti bila dia datang menemui aku
E                         Am  E    Am
Maka cepat-cepat kamu ngumpet du - lu

[Chorus]
Am                     Dm
Dan aku sudah pernah bilang
G                    C
Pacarku bukan cuma kamu saja
F            Dm
Ku mempunyai dua hati
E                     Am
Yang tak bisa untuk kutinggali  wooo wooo

[Chorus]
Am                     Dm
Dan aku sudah pernah bilang
G                   C
Janganlah kamu terlalu sayang
F                        Dm
Dan bila nanti kau menghilang
E                     Am   E     Am
Ku masih punya lelaki ca - da - ngan

[Interlude]
Am   Dm   G   C   F    Dm   E   Am
Am   Dm   G   C   F    Dm   E   Am  E  Am

[Chorus]
Am                     Dm
Dan aku sudah pernah bilang
G                    C
Pacarku bukan cuma kamu saja
F            Dm
Ku mempunyai dua hati
E                     Am
Yang tak bisa untuk kutinggali  hiii hi hi

[Chorus]
Am                     Dm
Dan aku sudah pernah bilang
G                   C
Janganlah kamu terlalu sayang
F                        Dm
Dan bila nanti kau menghilang
E                     Am   E    Am
Ku masih punya lelaki ca - da - ngan

[Chorus]
Am                     Dm
Dan aku sudah pernah bilang
G                    C
Pacarku bukan cuma kamu saja
F            Dm
Ku mempunyai dua hati
E                     Am
Yang tak bisa untuk kutinggali  wooo wooo

[Chorus]
Am                     Dm
Dan aku sudah pernah bilang
G                   C
Janganlah kamu terlalu sayang
F                        Dm
Dan bila nanti kau menghilang
E                     Am   E    Am
Ku masih punya lelaki ca - da - ngan

[Outro]
Am     E    Am   E                 Am   E
Aah… lelaki cadangan… ooh…  lelaki cadangan
       Am    E          Am
Lelaki cadangan… lelaki cadangan`,
    notes: '',
    youtubeUrl: 'https://youtu.be/fh61RTB1Rks?si=6r60WEgZ6BUOW_dv',
  },
  {
    id: 's-selimut-tetangga',
    title: 'Republik - Selimut Tetangga',
    musicalKey: 'C Mayor',
    bpm: 76,
    durationSec: 229,
    readiness: 'practice',
    leadVocal: 'Asya Azizah',
    structure: `Intro: C F
        Am C Dm G

Am            C
Bersabarlah sayang aku akan pulang 
Dm             G
Jangan dengarkan gosip murahan tentang aku 
Am             C
Berjanjilah sayang tuk slalu setia 
Dm             G
Meskipun ku tak di sampingmu 

F              G
Tak usah menangis meratapi aku 
F               G
Tak perlu kau berfikir ku meninggalkanmu 

Chorus:
 F                   G
Mana mungkin selimut tetangga 
        Em             Am
Hangati tubuhku dalam kedinginan 
   Dm                 G
Malah malam panjang setiap tidurku 
      C           Gm
Selalu kesepian 

    F                 G
Mana mungkin selimut tetangga 
        Em            Am
Hangati tubuhku dalam kedinginan 
       Dm             G
Malah malam panjang setiap tidurku 
      C       E
Selalu kesepian 

Am                    C
Berjanjilah sayang tuk slalu setia 
Dm                   G
Meski ku tak s'lalu di sampingmu 

F              G
Tak usah menangis meratapi aku 
F            G
Tak perlu kau berfikir ku meninggalkanmu 

Woouwoowww.....

(INTRO)
Am C Dm G

F                G
Tak usah menangis meratapi aku 
F                     G
Tak perlu kau berfikir ku meninggalkanmu 

Chorus:
   F             G
Mana mungkin selimut tetangga 
   Em          Am
Hangati tubuhku dalam kedinginan 
   Dm             G
Malah malam panjang setiap tidurku 
   C       Gm
Selalu kesepian 

   F          G
Mana mungkin selimut tetangga 
   Em          Am
Hangati tubuhku dalam kedinginan 
       Dm          G
Malah malam panjang setiap tidurku 
             C
Selalu kesepian 

Am            C
Bersabarlah sayang aku akan pulang`,
    notes: '',
    youtubeUrl: 'https://youtu.be/YVzv5pNh3F8?si=O1sSCK8TA5biVcat',
  },
];

export const INITIAL_SETLISTS: Setlist[] = [
  {
    id: 'sl-amanah-all',
    name: 'Setlist Lengkap Amanah Band',
    targetDurationMin: 25,
    songIds: INITIAL_SONGS.map((song) => song.id),
    notes: 'Memuat seluruh daftar lagu Amanah Band.',
  },
];

export const INITIAL_SCHEDULES: ScheduleEvent[] = [
  {
    id: 'ev-latihan-20261206',
    title: 'Latihan Rutin Amanah Band',
    category: 'rehearsal',
    date: '2026-12-06',
    startTime: '09:00',
    endTimeLabel: 'selesai',
    venue: 'Basecamp Amanah Band — Grand Permata Residence Blok M7 No.36, Sriamur - Tambun Utara, Kab. Bekasi',
    status: 'confirmed',
    amount: 0,
    notes: 'Latihan rutin pukul 09.00 WIB sampai selesai di Basecamp Amanah Band.',
    attendeeIds: ['m1', 'm2', 'm3', 'm4'],
  },
  {
    id: 'ev-revan-20261227',
    title: 'Acara Tasyakuran Khitan Ananda Revan',
    category: 'gig',
    date: '2027-01-10',
    startTime: '16:00',
    venue: 'Grand Permata Residence Blok M8',
    status: 'confirmed',
    amount: 500000,
    notes: '',
    attendeeIds: ['m1', 'm2', 'm3', 'm4'],
  },
];

export const INITIAL_GEAR: GearItem[] = [
  {
    id: 'g-ibanez-rg',
    name: 'Guitar Ibanez RG Series',
    category: 'guitar_bass',
    ownerId: 'm1',
    condition: 'prime',
    packed: false,
    notes: '',
  },
  {
    id: 'g-bass',
    name: 'Bass',
    category: 'guitar_bass',
    ownerId: 'm2',
    condition: 'prime',
    packed: false,
    notes: '',
  },
  {
    id: 'g-drum-electric',
    name: 'Drum Electric',
    category: 'drums',
    ownerId: 'm2',
    condition: 'prime',
    packed: false,
    notes: '',
  },
  {
    id: 'g-kabel-gitar-pedal',
    name: 'Kabel Guitar & Effects Processor NUX MG-101',
    category: 'cables_misc',
    ownerId: 'm1',
    condition: 'prime',
    packed: false,
    notes: '',
  },
  {
    id: 'g-kabel-bass-drum',
    name: 'Kabel Bass & Drum Electric',
    category: 'cables_misc',
    ownerId: 'm2',
    condition: 'prime',
    packed: false,
    notes: '',
  },
  {
    id: 'g-amplifier-microphone',
    name: 'Amplifier & Microphone',
    category: 'vocals_audio',
    ownerId: 'm3',
    condition: 'prime',
    packed: false,
    notes: '',
  },
  {
    id: 'g-red-rock-stratocaster-2',
    name: 'Red Rock Stratocaster',
    category: 'guitar_bass',
    ownerId: 'm1',
    condition: 'prime',
    packed: false,
    notes: '',
  },
];

export const INITIAL_FINANCE: FinanceEntry[] = [
  {
    id: 'f-khitanan-20261227',
    date: '2027-01-10',
    description: 'Manggung Acara Khitanan',
    category: 'Manggung',
    type: 'income',
    amount: 500000,
  },
];

export const INITIAL_DOCUMENTATION_PHOTOS: DocumentationPhoto[] = [
  {
    id: 'doc-amanah-promo-banner',
    title: 'Banner Promo Formasi Lengkap Amanah Band',
    category: 'promo',
    date: '2026-11-30',
    location: 'Studio Amanah Band',
    caption:
      'Desain banner promo resmi formasi lengkap personel Amanah Band dalam balutan busana hitam lengkap dengan logo Amanah Band.',
    imageUrl: '/src/assets/images/doc_event_8.jpg',
  },
  {
    id: 'doc-maulid-darurrahman-stage',
    title: 'Foto Bersama di Panggung Milad ke-9 TPA Darurrahman',
    category: 'backstage',
    date: '2026-09-19',
    location: 'Majelis Nurus Syafa’ah — TPA Darurrahman',
    caption:
      'Personel Amanah Band berpose bersama di atas panggung acara Maulid Nabi Muhammad SAW dan Milad ke-9 TPA Darurrahman.',
    imageUrl: '/assets/aistudio/image_c8ff0b43.png',
  },
  {
    id: 'doc-maulid-darurrahman-full',
    title: 'Formasi Lengkap Amanah Band — Milad TPA Darurrahman',
    category: 'backstage',
    date: '2026-09-19',
    location: 'Majelis Nurus Syafa’ah — TPA Darurrahman',
    caption:
      'Dokumentasi formasi lengkap seluruh personel dengan busana panggung serba hitam sebelum tampil di acara Maulid Nabi Muhammad SAW.',
    imageUrl: '/src/assets/images/doc_event_2.jpg',
  },
  {
    id: 'doc-maulid-sriamur-stage',
    title: 'Panggung Penampilan Maulid Nabi Muhammad SAW',
    category: 'gig',
    date: '2025-11-15',
    location: 'Sriamur, Tambun Utara, Kab. Bekasi',
    caption:
      'Suasana panggung malam peringatan Maulid Nabi Muhammad SAW bersama Amanah Band dengan tata lampu dan dekorasi panggung meriah.',
    imageUrl: '/src/assets/images/doc_event_7.jpg',
  },
  {
    id: 'doc-maulid-sriamur-closeup',
    title: 'Penampilan Live Peringatan Maulid Nabi Muhammad SAW',
    category: 'gig',
    date: '2025-11-15',
    location: 'Sriamur, Tambun Utara, Kab. Bekasi',
    caption:
      'Momen penampilan langsung Asya Azizah pada vokal, Ponco Hadi Mulyono pada gitar Ibanez, Arif Pratama pada drum elektrik, dan pengiring bass.',
    imageUrl: '/src/assets/images/doc_event_6.jpg',
  },
  {
    id: 'doc-hutri-81-action',
    title: 'Aksi Panggung Pentas Seni HUT RI ke-81',
    category: 'gig',
    date: '2026-08-29',
    location: 'RT 10 / RW 11 Sriamur, Tambun Utara',
    caption:
      'Aksi panggung Amanah Band mengenakan seragam putih resmi band dalam Malam Puncak Pentas Seni & Hiburan HUT RI ke-81.',
    imageUrl: '/src/assets/images/doc_event_5.jpg',
  },
  {
    id: 'doc-hutri-81-crowd',
    title: 'Malam Puncak Pentas Seni HUT RI ke-81 bersama Penonton',
    category: 'gig',
    date: '2026-08-29',
    location: 'Grand Residence, Sriamur, Tambun Utara',
    caption:
      'Antusiasme warga dan penonton yang memadati area panggung saat Amanah Band tampil di acara Malam Puncak HUT RI ke-81.',
    imageUrl: '/src/assets/images/doc_event_4.jpg',
  },
  {
    id: 'doc-logo-amanah',
    title: 'Logo Resmi Amanah Band',
    category: 'promo',
    date: '2026-08-01',
    location: 'Studio Amanah Band',
    caption:
      'Identitas visual dan logo resmi Amanah Band untuk atribut seragam panggung, spanduk acara, dan materi publikasi.',
    imageUrl: '/src/assets/images/doc_event_1.jpg',
  },
];

export const INITIAL_VIDEOS: VideoItem[] = [
  {
    id: 'vid-maulana-ya-maulana-20251102',
    title: 'Maulana Ya Maulana - Sabyan',
    category: 'gig',
    date: '2025-11-15',
    location: 'TPA Darurrahman Sriamur',
    notes:
      'Penampilan live Amanah Band membawakan lagu Maulana Ya Maulana di acara Maulid Nabi Muhammad SAW & Milad ke-8 TPA Darurrahman.',
    sourceType: 'youtube',
    youtubeUrl: 'https://youtu.be/xvyQM0Tqp8o?si=yejtcxtiBJGDhHoR',
  },
  {
    id: 'vid-assholatu-alannabi-20251102',
    title: "Assholatu 'Alannabi - Sabyan",
    category: 'gig',
    date: '2025-11-15',
    location: 'TPA Darurrahman Sriamur',
    notes:
      "Penampilan live Amanah Band membawakan lagu Assholatu 'Alannabi di acara Maulid Nabi Muhammad SAW & Milad ke-8 TPA Darurrahman.",
    sourceType: 'youtube',
    youtubeUrl: 'https://youtu.be/uOHZuYGvdAk?si=It3vyYGrJ5rUApqV',
  },
  {
    id: 'vid-mari-berserah-diri-youtube-20260919',
    title: 'Mari Berserah Diri - Amanah Band (Original Song)',
    category: 'gig',
    date: '2026-09-19',
    location: 'TPA Darurrahman Sriamur',
    notes:
      'Penampilan live Amanah Band membawakan lagu Mari Berserah Diri di acara Maulid Nabi Muhammad SAW & Milad ke-9 TPA Darurrahman.',
    sourceType: 'youtube',
    youtubeUrl: 'https://youtu.be/fV7sQ9QWT60?si=jr11oJ9QE-iS7mad',
  },
  {
    id: 'vid-hubbuka-fi-qalbi-youtube-20260919',
    title: 'Hubbuka Fi Qalbi - Ikyy Pahlevii',
    category: 'gig',
    date: '2026-09-19',
    location: 'TPA Darurrahman Sriamur',
    notes:
      'Penampilan live Amanah Band membawakan lagu Hubbuka Fi Qalbi di acara Maulid Nabi Muhammad SAW & Milad ke-9 TPA Darurrahman.',
    sourceType: 'youtube',
    youtubeUrl: 'https://youtu.be/OXLStQZfyZQ?si=Hvq05vhYamOTLq69',
  },
];



