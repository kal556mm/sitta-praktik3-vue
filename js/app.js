// ==========================================================================
// ROOT APPLICATION: app.js
// Pusat Kendali State, Filter Global, dan Inisialisasi Vue Instance
// ==========================================================================

// 1. REGISTRASI FILTER GLOBAL (KRITERIA 1.2 & 1.7)
// Memudahkan formatting teks/angka secara konsisten di seluruh komponen
Vue.filter("rupiah", function (value) {
  if (!value || isNaN(value)) return "Rp 0";
  return "Rp " + value.toLocaleString("id-ID");
});

Vue.filter("satuanBuah", function (value) {
  if (value === undefined || value === null) return "0 buah";
  return value + " buah";
});

// 2. INISIALISASI VUE ROOT INSTANCE
new Vue({
  el: "#app",
  data: {
    // Tab aktif untuk navigasi (Stok atau Tracking)
    tab: "stok",

    // State terpusat (Penyimpanan data utama)
    state: {
      upbjjList: [],
      kategoriList: [],
      pengirimanList: [],
      paket: [],
      stok: [],
      tracking: [],
    },
  },

  // Lifecycle Hook: Fetch data saat aplikasi pertama kali dimuat
  async created() {
    try {
      const dataMentah = await DataService.fetchBahanAjar();
      this.state = dataMentah;
    } catch (error) {
      console.error("Gagal memuat state awal aplikasi:", error);
    }
  },

  methods: {
    // Method untuk menambah stok dari komponen <ba-stock-table>
    handleTambahStok(bukuBaru) {
      this.state.stok.push(bukuBaru);
    },

    // Method untuk menambah transaksi DO dari komponen <do-tracking>
    handleTambahDO(doBaru) {
      // Karena format JSON awal soal adalah array objek dengan kunci unik,
      // kita bungkus payload ke dalam kunci nomor DO yang baru.
      const dataBaru = {
        [doBaru.noDO]: {
          nim: doBaru.nim,
          nama: doBaru.nama,
          status: doBaru.status,
          ekspedisi: doBaru.ekspedisi,
          tanggalKirim: doBaru.tanggalKirim,
          paket: doBaru.paket,
          total: doBaru.total,
          perjalanan: doBaru.perjalanan,
        },
      };
      this.state.tracking.push(dataBaru);
    },

    // Method untuk menghapus data via Modal konfirmasi
    handleTriggerDelete(kodeBuku) {
      const indeks = this.state.stok.findIndex((b) => b.kode === kodeBuku);
      if (indeks !== -1) {
        const namaBuku = this.state.stok[indeks].judul;
        // Memanggil method di komponen modal melalui ref
        this.$refs.modal.open(
          "Konfirmasi Hapus Data",
          `Apakah Anda yakin ingin menghapus data buku "${namaBuku}"?`,
          () => {
            this.state.stok.splice(indeks, 1);
          },
        );
      }
    },
  },
});
