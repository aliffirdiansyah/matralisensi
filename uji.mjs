// Uji silang format token web vs .NET: node tools/MatraLisensiWeb/uji.mjs <kunci.pem> <kode MTR-...>
// Mencetak JSON {aktivasi, superadmin}; verifikasi dengan TandaLisensi.Verifikasi + kunci publik pasangan PEM itu.
import { readFileSync } from "node:fs";
import { bacaKode, imporKunciPem, keyAktivasi, tokenSuperAdmin } from "./lisensi.js";

const [pem, teksKode] = process.argv.slice(2);
const kunci = await imporKunciPem(readFileSync(pem, "utf8"));
const kode = bacaKode(teksKode);
console.log(JSON.stringify({
    aktivasi: await keyAktivasi(kode, "PT Contoh Mébel", "2027-12-31", kunci),
    superadmin: await tokenSuperAdmin(kode, 8, kunci),
}));
