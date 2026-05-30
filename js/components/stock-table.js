Vue.component("ba-stock-table", {
  template: "#tpl-stock",
  props: {
    stokData: { type: Array, required: true },
    upbjjList: { type: Array, required: true },
    kategoriList: { type: Array, required: true },
  },
  data() {
    return {
      searchQuery: "",
      filterDaerah: "",
      filterKategori: "",
      filterKritis: false,
      sortBy: "judul",
      // Model Form Create Baru
      formBaru: {
        kode: "",
        judul: "",
        kategori: "",
        upbjj: "",
        lokasiRak: "",
        harga: 0,
        qty: 0,
        safety: 5,
        catatanHTML: "",
      },
    };
  },
  // MASUK KRITERIA 1.5 - WATCHER 1 (Dependent Option Reset)
  watch: {
    filterDaerah: function (newVal) {
      if (newVal === "") {
        this.filterKategori = "";
      }
    },
  },
  // MASUK KRITERIA 1.4 - COMPUTED PROPERTY (No Recompute / Cached Filter)
  computed: {
    filterStok() {
      let hasil = [...this.stokData];

      // 1. Filter Search Text
      if (this.searchQuery) {
        const q = this.searchQuery.toLowerCase();
        hasil = hasil.filter(
          (b) =>
            b.kode.toLowerCase().includes(q) ||
            b.judul.toLowerCase().includes(q),
        );
      }
      // 2. Filter Dropdown Wilayah
      if (this.filterDaerah) {
        hasil = hasil.filter((b) => b.upbjj === this.filterDaerah);
      }
      // 3. Filter Dependent Dropdown Kategori
      if (this.filterDaerah && this.filterKategori) {
        hasil = hasil.filter((b) => b.kategori === this.filterKategori);
      }
      // 4. Filter Stok Kritis/Re-order
      if (this.filterKritis) {
        hasil = hasil.filter((b) => b.qty === 0 || b.qty < b.safety);
      }
      // 5. Sorting Data
      hasil.sort((a, b) => {
        if (this.sortBy === "harga" || this.sortBy === "qty") {
          return a[this.sortBy] - b[this.sortBy];
        }
        return a[this.sortBy].localeCompare(b[this.sortBy]);
      });

      return hasil;
    },
  },
  methods: {
    resetFilter() {
      this.searchQuery = "";
      this.filterDaerah = "";
      this.filterKategori = "";
      this.filterKritis = false;
      this.sortBy = "judul";
    },
    simpanBukuBaru() {
      const f = this.formBaru;
      // Validasi Input Sederhana (Kriteria 1.6)
      if (
        !f.kode ||
        !f.judul ||
        !f.kategori ||
        !f.upbjj ||
        f.harga <= 0 ||
        f.qty < 0
      ) {
        alert(
          "Peringatan: Mohon lengkapi semua data formulir bahan ajar dengan benar!",
        );
        return;
      }
      f.catatanHTML = `Stok awal diinput pada rak ${f.lokasiRak || "-"}`;
      this.$emit("add-stok", { ...f });

      // Reset Form
      this.formBaru = {
        kode: "",
        judul: "",
        kategori: "",
        upbjj: "",
        lokasiRak: "",
        harga: 0,
        qty: 0,
        safety: 5,
        catatanHTML: "",
      };
    },
    updateStokKeyboard(buku) {
      // Triggered on Enter Keyboard (Kriteria 1.6)
      if (buku.qty < 0) buku.qty = 0;
      alert(
        `Berhasil memperbarui kuantitas Buku ${buku.judul} menjadi ${buku.qty} buah.`,
      );
    },
    requestHapus(kodeBuku) {
      // Memanggil global custom modal emit (Kriteria 1.6 & 1.1)
      this.$emit("trigger-delete", kodeBuku);
    },
  },
});
