let daftarProduk = [];
let keranjangBelanja = [];

const kontainerKatalog = document.getElementById('kontainerKatalog');
const inputPencarian = document.getElementById('inputPencarian');
const tabelKeranjang = document.getElementById('tabelKeranjang');
const elemenTotalHarga = document.getElementById('elemenTotalHarga');
const btnSelesaiTransaksi = document.getElementById('btnSelesaiTransaksi');

const formProduk = document.getElementById('formProduk');
const adminId = document.getElementById('adminId');
const adminNama = document.getElementById('adminNama');
const adminHarga = document.getElementById('adminHarga');
const btnSimpanProduk = document.getElementById('btnSimpanProduk');
const btnBatalEdit = document.getElementById('btnBatalEdit');
const tabelAdminProduk = document.getElementById('tabelAdminProduk');

async function inisialisasiData() {
    const dataLokal = localStorage.getItem('data_barang_akhuak'); 
    if (dataLokal) {
        daftarProduk = JSON.parse(dataLokal);
    } else {
        try {
            const respon = await fetch('products.json');
            daftarProduk = await respon.json();
            simpanKePenyimpananLokal();
        } catch (error) {
            console.error("Gagal mengambil file products.json, menggunakan data fallback internal", error);
            daftarProduk = [
                { id: "BRG001", nama: "Gula Pasir 1kg", harga: 15000 },
                { id: "BRG002", nama: "Minyak Goreng 1L", harga: 18000 }
            ];
            simpanKePenyimpananLokal();
        }
    }
    renderSistem();
}

function simpanKePenyimpananLokal() {
    localStorage.setItem('data_barang_akhuak', JSON.stringify(daftarProduk));
}

function renderSistem() {
    tampilkanKatalog(daftarProduk);
    tampilkanTabelAdmin();
    hitungTotalBelanja();
}

function tampilkanKatalog(produkUntukDitampilkan) {
    kontainerKatalog.innerHTML = '';
    if (produkUntukDitampilkan.length === 0) {
        kontainerKatalog.innerHTML = `<p style="color: var(--danger-color)">Produk tidak ditemukan</p>`;
        return;
    }

    produkUntukDitampilkan.forEach(produk => {
        const kartu = document.createElement('div');
        kartu.className = 'produk-card';
        kartu.innerHTML = `
            <h4>${produk.nama}</h4>
            <p>Rp ${produk.harga.toLocaleString('id-ID')}</p>
            <button class="btn-tambah" onclick="tambahKeKeranjang('${produk.id}')">Tambah</button>
        `;
        kontainerKatalog.appendChild(kartu);
    });
}

inputPencarian.addEventListener('input', (e) => {
    const kataKunci = e.target.value.toLowerCase();
    const hasilFilter = daftarProduk.filter(produk => 
        produk.nama.toLowerCase().includes(kataKunci) || produk.id.toLowerCase().includes(kataKunci)
    );
    tampilkanKatalog(hasilFilter);
});

function tambahKeKeranjang(id) {
    const produk = daftarProduk.find(p => p.id === id);
    const itemDiKeranjang = keranjangBelanja.find(item => item.id === id);

    if (itemDiKeranjang) {
        itemDiKeranjang.jumlah += 1;
    } else {
        keranjangBelanja.push({ ...produk, jumlah: 1 });
    }
    renderKeranjang();
}

function hapusDariKeranjang(id) {
    keranjangBelanja = keranjangBelanja.filter(item => item.id !== id);
    renderKeranjang();
}

function renderKeranjang() {
    tabelKeranjang.innerHTML = '';
    keranjangBelanja.forEach(item => {
        const subtotal = item.harga * item.jumlah;
        const baris = document.createElement('tr');
        baris.innerHTML = `
            <td>${item.nama}</td>
            <td>Rp ${item.harga.toLocaleString('id-ID')}</td>
            <td>${item.jumlah}</td>
            <td>Rp ${subtotal.toLocaleString('id-ID')}</td>
            <td><button class="btn-hapus" onclick="hapusDariKeranjang('${item.id}')">X</button></td>
        `;
        tabelKeranjang.appendChild(baris);
    });
    hitungTotalBelanja();
}

function hitungTotalBelanja() {
    const total = keranjangBelanja.reduce((sum, item) => sum + (item.harga * item.jumlah), 0);
    elemenTotalHarga.textContent = `Rp ${total.toLocaleString('id-ID')}`;
}

btnSelesaiTransaksi.addEventListener('click', () => {
    if (keranjangBelanja.length === 0) {
        alert("Keranjang masih kosong!");
        return;
    }
    alert("Transaksi berhasil diproses!");
    keranjangBelanja = [];
    renderKeranjang();
});

function tampilkanTabelAdmin() {
    tabelAdminProduk.innerHTML = '';
    daftarProduk.forEach((produk, index) => {
        const baris = document.createElement('tr');
        baris.innerHTML = `
            <td>${produk.id}</td>
            <td>${produk.nama}</td>
            <td>Rp ${produk.harga.toLocaleString('id-ID')}</td>
            <td>
                <button class="btn-edit" onclick="siapkanEditProduk(${index})">Ubah</button>
                <button class="btn-hapus" onclick="hapusProduk('${produk.id}')">Hapus</button>
            </td>
        `;
        tabelAdminProduk.appendChild(baris);
    });
}

formProduk.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = adminId.value.trim();
    const nama = adminNama.value.trim();
    const harga = parseInt(adminHarga.value);
    const indexEdit = document.getElementById('adminIndex').value;

    if (indexEdit === "") {
        if (daftarProduk.some(p => p.id === id)) {
            alert("ID Barang sudah terdaftar!");
            return;
        }
        daftarProduk.push({ id, nama, harga });
    } else {
        const idx = parseInt(indexEdit);
        daftarProduk[idx] = { id, nama, harga };
        resetFormAdmin();
    }

    simpanKePenyimpananLokal();
    renderSistem();
    formProduk.reset();
});

function siapkanEditProduk(index) {
    const produk = daftarProduk[index];
    adminId.value = produk.id;
    adminId.disabled = true; 
    adminNama.value = produk.nama;
    adminHarga.value = produk.harga;
    document.getElementById('adminIndex').value = index;
    
    btnSimpanProduk.textContent = "Simpan Perubahan";
    btnBatalEdit.style.display = "inline-block";
}

btnBatalEdit.addEventListener('click', resetFormAdmin);

function resetFormAdmin() {
    formProduk.reset();
    adminId.disabled = false;
    document.getElementById('adminIndex').value = "";
    btnSimpanProduk.textContent = "Tambah Barang";
    btnBatalEdit.style.display = "none";
}

function hapusProduk(id) {
    if (confirm("Apakah Anda yakin ingin menghapus produk ini dari sistem?")) {
        daftarProduk = daftarProduk.filter(p => p.id !== id);
        keranjangBelanja = keranjangBelanja.filter(item => item.id !== id);
        
        simpanKePenyimpananLokal();
        renderSistem();
        renderKeranjang();
    }
}

inisialisasiData();