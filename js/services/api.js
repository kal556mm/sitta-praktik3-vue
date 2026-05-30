const DataService = {
  async fetchBahanAjar() {
    try {
      const response = await fetch("/data/dataBahanAjar.json");
      if (!response.ok) {
        throw new Error("Gagal memuat database bahan ajar.");
      }
      return await response.json();
    } catch (error) {
      console.error("Error DataService:", error);

      return {
        upbjjList: [],
        kategoriList: [],
        pengirimanList: [],
        paket: [],
        stok: [],
        tracking: [],
      };
    }
  },
};
