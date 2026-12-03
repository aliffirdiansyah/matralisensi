// Format kode instalasi / token Matra, sama dengan MatraLib/Lib/General/TandaLisensi.cs (dipakai index.html dan uji.mjs).
//   Kode  : "MTR-" + base64url(JSON {id, komputer, dibuat, versi})
//   Token : base64url(JSON {jenis, id, pelanggan, sampai, dibuat}) + "." + base64url(ECDSA P-256 SHA-256, r||s 64 byte)
// WebCrypto menghasilkan tanda tangan IEEE P1363 (r||s), sama dengan bawaan .NET ECDsa.SignData / VerifyData.
export const AWALAN_KODE = "MTR-";
export const JENIS_AKTIVASI = "aktivasi";
export const JENIS_SUPERADMIN = "superadmin";

const bersihkan = s => (s ?? "").replace(/\s+/g, "");

export function b64(bytes) {
    let s = "";
    for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
    return btoa(s).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}

export function dariB64(s) {
    const t = s.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(t + "=".repeat((4 - t.length % 4) % 4));
    return Uint8Array.from(bin, c => c.charCodeAt(0));
}

export function bacaKode(kode) {
    const t = bersihkan(kode);
    if (!t.toUpperCase().startsWith(AWALAN_KODE)) throw new Error("Kode instalasi harus diawali MTR-.");
    let k;
    try { k = JSON.parse(new TextDecoder().decode(dariB64(t.slice(AWALAN_KODE.length)))); }
    catch { throw new Error("Kode instalasi tidak valid."); }
    if (!k || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(k.id ?? ""))
        throw new Error("Kode instalasi tidak valid.");
    return k;
}

// DateTime lokal tanpa zona, seperti DateTime.Now .NET (aplikasi membandingkan dengan waktu lokal server)
export function waktuLokal(d) {
    const p = (n, l = 2) => String(n).padStart(l, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export async function imporKunciPem(pem) {
    const isi = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
    if (!isi) throw new Error("File kunci kosong.");
    const der = Uint8Array.from(atob(isi), c => c.charCodeAt(0));
    try {
        // non-extractable: setelah diimpor, kunci tidak bisa dibaca keluar lagi dari browser
        return await crypto.subtle.importKey("pkcs8", der, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
    } catch {
        throw new Error("Bukan kunci privat ECDSA P-256 (PKCS#8 PEM, kunci-privat.pem dari Matra Lisensi).");
    }
}

export async function tandatangani(isi, kunci) {
    // urutan properti = record Isi C#
    const json = JSON.stringify({ jenis: isi.jenis, id: isi.id, pelanggan: isi.pelanggan ?? null, sampai: isi.sampai ?? null, dibuat: isi.dibuat });
    const bagian = b64(new TextEncoder().encode(json));
    const tanda = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, kunci, new TextEncoder().encode(bagian));
    return bagian + "." + b64(tanda);
}

export function keyAktivasi(kode, pelanggan, sampai, kunci) {
    const p = (pelanggan ?? "").trim();
    return tandatangani({ jenis: JENIS_AKTIVASI, id: kode.id, pelanggan: p || null,
        sampai: sampai ? sampai + "T00:00:00" : null, dibuat: waktuLokal(new Date()) }, kunci);
}

export function tokenSuperAdmin(kode, jam, kunci) {
    const n = new Date();
    return tandatangani({ jenis: JENIS_SUPERADMIN, id: kode.id, pelanggan: null,
        sampai: waktuLokal(new Date(n.getTime() + jam * 3600000)), dibuat: waktuLokal(n) }, kunci);
}
