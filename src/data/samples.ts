import { VibeData } from "../types";

export const SAMPLE_GROUPS: VibeData[] = [
  {
    id: "sample-1",
    group_name: "Grup WA Keluarga Besar 🏡",
    vibe_score: 58,
    vibe_label: "Overthinking",
    vibe_summary: "Penuh dengan sebaran tautan berita konspirasi grup sebelah, ucapan selamat pagi dengan gambar bunga mawar beku berkilau, dan anggota yang gampang salah paham kalau lupa pakai emoji senyum.",
    tension_level: 45,
    tension_topics: [
      "Berita hoaks pembagian bantuan kuota gratis",
      "Perbedaan selera politik antar paman",
      "Siapa yang membaca tapi tidak membalas broadcast doa pagi"
    ],
    recipes: [
      "Kirim stiker jempol raksasa di setiap info mencurigakan sebagai jalan damai.",
      "Interupsi perdebatan politik dengan mengirim foto kucing gemoy atau cucu terlucu.",
      "Tanyakan resep masakan secara spesifik ke tante yang lagi ngambek biar suasana mencair."
    ],
    members: [
      {
        name: "Tante Sri 👩",
        role: "The Info Broadcaster",
        description: "Hampir setiap jam membagikan teks panjang yang diawali 'Copas dari grup sebelah..' tanpa memedulikan akurasi berita, diakhiri dengan stiker berkat."
      },
      {
        name: "Om Hari 👨",
        role: "The Typo Queen",
        description: "Ngetik disingkat-singkat luar biasa (yg, dmn, bsk, sdh) sampai mirip sandi rumit. Sering typo kata sensitif tapi enggan meralat."
      },
      {
        name: "Siska 👧",
        role: "The Silent Supporter",
        description: "Anak muda penyelamat suasana yang tugasnya cuma drop stiker 'Siap' atau 'Terima kasih Om' agar chat grup tidak terasa sunyi membeku."
      }
    ],
    timestamp: "31 Mei 2026, 16.00 WIB"
  },
  {
    id: "sample-2",
    group_name: "Internal - Projek ASAP 😤🔨",
    vibe_score: 32,
    vibe_label: "Toxic",
    vibe_summary: "Ketegangan pasif-agresif tingkat tinggi. Semua orang pura-pura santai menggunakan akhiran 'yaaa' atau 'siap kak' di depan, tapi aslinya gemetar panik melihat revisi jam 11 malam.",
    tension_level: 85,
    tension_topics: [
      "Mentarget pengerjaan tugas lembur akhir pekan",
      "Miskomunikasi pembagian jobdesc antara tim desain dan tim koding",
      "Revisi mendadak dari atasan berlabel 'URGENT'"
    ],
    recipes: [
      "Sepakati jam larangan mengirim chat kerja lepas pukul 20.00 malam demi kesehatan mental.",
      "Sogok tim pakai martabak manis cokelat keju di sela-sela revisi berat biar semangat bangkit.",
      "Gelar sesi curhat atau 'sambat bareng' 10 menit tanpa ada atasan di dalam ruang obrolan."
    ],
    members: [
      {
        name: "Rian 🧑‍💻",
        role: "The Drama Starter",
        description: "Gemar menanyakan status tugas tersulit pada hari Jumat jam 16.55 sore sambil tag '@all' lalu menutup laptopnya."
      },
      {
        name: "Devi 👩‍🎨",
        role: "The Overthinker",
        description: "Tidak berani mengirim respon tanpa menyertakan minimal tiga emoji sungkem '🙏' dan selalu membaca ulang chatnya 5 kali."
      },
      {
        name: "Bano 🧑‍💼",
        role: "The Ghost",
        description: "Terakhir kali terlihat mengetik (typing...) dua minggu lalu. Hanya muncul mengirim emotikon 'OK' sesekali saat ditag berkali-kali."
      }
    ],
    timestamp: "31 Mei 2026, 15.30 WIB"
  },
  {
    id: "sample-3",
    group_name: "Wacana Liburan Kuliah 🤙🥥",
    vibe_score: 15,
    vibe_label: "Dead",
    vibe_summary: "Kondisi grup layaknya kota mati tanpa penghuni. Terakhir kali ramai adalah setahun lalu saat merencanakan camping bersama yang berujung batal total karena badai wacana.",
    tension_level: 12,
    tension_topics: [
      "Menentukan tanggal kosong yang cocok bagi semua orang",
      "Selalu ada yang mendadak 'sakit' atau 'ada acara keluarga' di hari H",
      "Saling tunggu siapa yang mau memulai percakapan"
    ],
    recipes: [
      "Jangan tanya 'Kapan kosong?', langsung buat polling tanggal konkret akhir pekan depan.",
      "Pancing grup dengan membagikan foto kuliner menggugah selera atau tempat camping promo tiket.",
      "Berikan denda Rp50.000 bagi siapa saja yang melakukan pembatalan sepihak setelah patungan dibayar."
    ],
    members: [
      {
        name: "Maul 🧑‍🎤",
        role: "The Hype Man",
        description: "Yang paling semangat bikin rencana liburan, buat dokumen perjalanan detail, tapi dia sendiri yang tidur ketiduran pas hari penjemputan."
      },
      {
        name: "Nabila 🙋‍♀️",
        role: "The Critic",
        description: "Selalu menolak opsi hotel atau destinasi dengan alasan kejauhan, kemahalan, atau becek, tapi tidak pernah memberikan alternatif solusi."
      },
      {
        name: "Kevin 🕺",
        role: "The Silent Reader",
        description: "Selalu membaca semua obrolan secara instan (centang dua biru menyala), namun tidak pernah membalas apapun. Sang silent reader legendaris."
      }
    ],
    timestamp: "31 Mei 2026, 12.15 WIB"
  }
];

export const MOCK_CHAT_LOGS = {
  family: `[08:12] Tante Sri: Selamat pagi semuanya, semoga hari kita berkah amin.. 🙏🌹 (Kirim Gambar Mawar Kelap-Kelip)
[08:15] Om Hari: pagi mbak sri,, dmn skrg??
[08:18] Tante Sri: Di rumah saja nih Hari. Oh ya, ini ada info penting sekali! Dibaca ya sebelum dihapus pemerintah!!! https://info-kuota-gratis-palsu.com.id/dana-bansos
[08:22] Siska: Tante Sri, mending jangan diklik linknya. Itu kelihatannya hoaks penipuan phising tante, kemarin teman siska rekeningnya kena kuras habis gara-gara klik begituan.
[08:25] Tante Sri: Lho siska, tante kan cuma berbagi info baik. Kok dibilang menyebar hoaks? Tante juga dapet dari grup pengajian sebelah kok, masa guru ngaji bohong?? 😠
[08:27] Om Hari: beul siska,, jgn suudzon sm org tua.. g baik.. sy sdh dftr td dpt sms konfirmasi tp blm masuk kuotany bsk kli ya
[08:29] Siska: Duh Om Hari jgn dilanjutin! Itu bahaya banget datanya bisa diambil orang!
[08:35] Om Hari: y sdh sy hps aj,, pening kpalaku`,
  work: `[16:45] Rian: Guys, progres figma untuk modul pembayaran udah sampe mana ya? Soalnya Senin kita mau langsung integrasi backend nih, biar ga keteteran. @all
[16:47] Devi: Maaf mas Rian, kemarin kan ada revisi tombol diskon ya dari pak Bos. Jadi ini lagi disesuaikan lagi layoutnya, diusahakan kelar secepatnya ya mas 🙏🙏🙏 Siap salah mas.
[16:50] Rian: Lho, bukannya revisi tombol diskon itu cuma ubah warna ya dev? Kok layoutnya jadi berubah juga? Kalau molor ga enak lho sama anak backend, kita dinilai males nanti.
[16:52] Devi: Eh.. iya mas, maaf mas. Soalnya text boxnya juga kekecilan kalau pakai bahasa Indonesia kata pak Bos. Tapi ini saya kebut kok mas, malam ini saya lemburin ga apa-apa banget dibilang lambat asal rapi. 🙏🙏🙏
[16:55] Rian: Oke sip, ditunggu malam ini ya dev jam 11 malam. Soalnya sabtu minggu tim backend mau mulai cicil. Oh ya sekalian modul checkout dicek lagi ya, makasih kerja kerasnya.
[16:58] Devi: Siap mas Rian, siap dikerjakan malam ini. 😭 (deleted message)
[17:15] Rian: Bano gimana progres API-nya? Aman kan? @Bano
[17:16] Bano is typing...
[17:35] Rian: @Bano ?
[18:00] Bano: OK`
};
