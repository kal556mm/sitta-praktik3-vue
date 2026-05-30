Vue.component("do-tracking", {
  template: "#tpl-tracking",
  props: {
    // Data Array Utama hasil Fetching dari dataBahanAjar.json
    trackingData: {
      type: Array,
      required: true,
    },
    paketList: {
      type: Array,
      required: true,
    },
    ekspedisiList: {
      type: Array,
      required: true,
    },
  },
  data() {
    return {
      // State untuk Kolom Pencarian / Lacak Status
      searchKey: "",
      hasilLacak: null,

      // State Model Formulir Pemesanan DO Baru
      formDO: {
        nim: "",
        nama: "",
        ekspedisi: "",
        paketKode: "",
        tanggalKirim: "",
        biaya: 0,
      },

      // Tempat penampungan sementara objek paket hasil Watcher
      detailPaketTerpilih: null,

      // Input manual log catatan baru oleh petugas gudang
      logKeterangan: "",
    };
  },

  // KRITERIA 1.5 - WATCHERS (Minimal 2 Watcher Aktif di Aplikasi)
  // Watcher Kedua: Memantau Perubahan Kode Paket Pilihan Mahasiswa
  watch: {
    "formDO.paketKode": function (newKode) {
      // Jika pilihan dikosongkan kembali oleh user
      if (!newKode) {
        this.detailPaketTerpilih = null;
        this.formDO.biaya = 0;
        return;
      }

      // Cari data objek paket yang cocok di dalam paketList (dataBahanAjar.json)
      const target = this.paketList.find((p) => p.kode === newKode);
      if (target) {
        this.detailPaketTerpilih = target;
        this.formDO.biaya = target.harga; // Sinkronisasi otomatis subtotal harga paket
      }
    },
  },

  // KRITERIA 1.4 - COMPUTED PROPERTY (Kalkulasi Sekuensial Otomatis Caching)
  // Membuat Formulasi Nomor DO Otomatis: DO[Tahun]-[Nomor Urut Sekuensial]
  computed: {
    generateNoDO() {
      const tahunAktif = new Date().getFullYear(); // Mendapatkan tahun berjalan (2026)
      const jumlahData = this.trackingData.length;
      const urutanBerikutnya = jumlahData + 1;

      // Format angka menjadi 3 digit (contoh: 1 menjadi 001, 11 menjadi 011)
      const padUrutan = String(urutanBerikutnya).padStart(3, "0");
      return `DO${tahunAktif}-${padUrutan}`;
    },
  },

  methods: {
    // KRITERIA 1.6 - VALIDASI FORMULIR INPUT & HANDLER MOUSE CLICK
    // Pemrosesan Pemesanan Delivery Order Baru
    prosesTambahDO() {
      const f = this.formDO;

      // Validasi Input Sederhana (Memastikan tidak ada field kosong)
      if (!f.nim || !f.nama || !f.ekspedisi || !f.paketKode) {
        alert(
          "Peringatan: Seluruh kelengkapan data pengiriman DO Mahasiswa wajib diisi!",
        );
        return;
      }

      // Format Tanggal Lokal Indonesia: DD Bulan YYYY
      const opsiOtomatis = { day: "numeric", month: "long", year: "numeric" };
      const tanggalFormatted = new Date().toLocaleDateString(
        "id-ID",
        opsiOtomatis,
      );

      // Membuat struktur data baru (Payload) yang rapi
      const payloadBaru = {
        noDO: this.generateNoDO,
        nim: f.nim,
        nama: f.nama,
        status: "Diproses Gudang",
        ekspedisi: f.ekspedisi,
        tanggalKirim: tanggalFormatted,
        paket: f.paketKode,
        total: f.biaya,
        // Log manifest awal untuk lini masa progress bar kurir
        perjalanan: [
          {
            waktu: new Date().toLocaleString("id-ID"),
            keterangan: "Manifest Awal: Paket siap dikemas di gudang tiras UT.",
          },
        ],
      };

      // Mengirimkan data (Emit event) ke Root Vue Instance di app.js
      this.$emit("add-do", payloadBaru);

      // Tampilkan pesan sukses terbit
      alert(
        `Sukses! Transaksi Pengiriman ${payloadBaru.noDO} resmi didaftarkan ke sistem.`,
      );

      // Reset isi kolom formulir kembali kosong bersih
      this.formDO = {
        nim: "",
        nama: "",
        ekspedisi: "",
        paketKode: "",
        tanggalKirim: "",
        biaya: 0,
      };
    },

    // PUSAT LACAK: Logika Penjelajah Objek Bertingkat (Deep Structure Traversal)
    // Mampu menembus struktur format data json asli bawaan soal
    lacakSitta() {
      if (!this.searchKey) {
        alert("Mohon masukkan Nomor DO atau NIM terlebih dahulu, Pak!");
        return;
      }

      // Fungsi pencarian pintar menembus data array ter-enkapsulasi kunci objek
      const target = this.trackingData.find((t) => {
        // Ambil kunci pertama di dalam objek (misalnya teks string "DO2025-0001")
        const keys = Object.keys(t);
        const nomorDO = keys[0];
        const dataDalam = t[nomorDO];

        if (!dataDalam) return false;

        // Memeriksa kecocokan data string input dengan Nomor DO atau NIM Mahasiswa
        return (
          nomorDO.toLowerCase() === this.searchKey.toLowerCase() ||
          dataDalam.nim === this.searchKey
        );
      });

      if (target) {
        // Jika data ditemukan, urai strukturnya agar siap dicetak reaktif di HTML
        const nomorDO = Object.keys(target)[0];
        this.hasilLacak = {
          noDO: nomorDO,
          ...target[nomorDO],
        };
      } else {
        // Jika data kosong, hapus tampilan pencarian lama dan nyalakan ALERT!
        this.hasilLacak = null;
        alert(
          "Maaf, Data nomor DO atau NIM Mahasiswa tidak ditemukan di sistem SITTA UT!",
        );
      }
    },

    // KRITERIA 1.6 - KEYBOARD HANDLER [ESC]
    // Menghapus data kolom pencarian secara instan via tombol keyboard escape
    resetLacakEsc() {
      this.searchKey = "";
      this.hasilLacak = null;
    },

    // FITUR INTERAKTIF GUDANG: Update Manifest Perjalanan Secara Dinamis
    tambahLogPerjalanan() {
      if (!this.logKeterangan || !this.hasilLacak) return;

      const logBaru = {
        waktu: new Date().toLocaleString("id-ID"),
        keterangan: this.logKeterangan,
      };

      // Masukkan log baru ke barisan riwayat perjalanan kurir logistik
      this.hasilLacak.perjalanan.push(logBaru);

      // REAKTIF STATUS: Otomatis mengubah progress bar jika kata kunci bermakna sampai/terima
      const teksKeterangan = this.logKeterangan.toLowerCase();
      if (
        teksKeterangan.includes("terima") ||
        teksKeterangan.includes("sampai") ||
        teksKeterangan.includes("tiba")
      ) {
        this.hasilLacak.status = "Selesai / Diterima";
      } else {
        this.hasilLacak.status = "Dalam Perjalanan";
      }

      // Kosongkan kembali input log petugas
      this.logKeterangan = "";
    },
  },
});
