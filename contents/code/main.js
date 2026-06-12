// Buraya istediğin kadar hedef kimliği virgülle ayırarak ekleyebilirsin
const HEDEF_KIMLIKLER = [
    "com.twitter.viewer.twitter_tiktok_viewer",
    "AirPlayServer"
];

function pencereyiOrtayaKilitle(pencere) {
    if (!pencere) return;
    console.log("[AutoCenter] Yeni pencere algılandı. Başlık: " + pencere.caption + ", Sınıf: " + pencere.resourceClass + ", NormalPencere: " + pencere.normalWindow);

    if (!pencere.normalWindow) return;

    const resourceClassStr = pencere.resourceClass ? pencere.resourceClass.toString() : "";

    // YENİ MANTIK: HEDEF_KIMLIKLER dizisindeki herhangi bir (some) kimlik eşleşirse true döner
    const kimlikEslesti = HEDEF_KIMLIKLER.some(kimlik => resourceClassStr.indexOf(kimlik) !== -1);

    if (kimlikEslesti) {
        console.log("[AutoCenter] Hedef pencere eşleşti! Sabitleme işlemi başlatılıyor...");

        // Pencereyi tam merkeze çakan çekirdek fonksiyon
        const zorlaOrtala = function () {
            const ekran = workspace.clientArea(KWin.MaximizeArea, pencere);
            const geo = pencere.frameGeometry;
            if (!geo || geo.width <= 0 || geo.height <= 0) return;

            const hedefX = ekran.x + (ekran.width - geo.width) / 2;
            const hedefY = ekran.y + (ekran.height - geo.height) / 2;

            const xFarki = Math.abs(geo.x - hedefX);
            const yFarki = Math.abs(geo.y - hedefY);

            // Sonsuz döngüyü engellemek ve hassas konumlandırma için 1 piksel tolerans payı bırak
            if (xFarki > 1.0 || yFarki > 1.0) {
                console.log("[AutoCenter] Pencere hareket etti veya boyutu değişti! Merkez konumuna geri kilitleniyor...");
                pencere.frameGeometry = {
                    x: hedefX,
                    y: hedefY,
                    width: geo.width,
                    height: geo.height
                };
            }
        };


        // 1. Pencere ekrana ilk düştüğü an zorla ortaya al
        zorlaOrtala();

        // 2. KİLİT NOKTASI: Pencere hareket ettirilmeye veya boyutu değiştirilmeye çalışılırsa zorla geri çek
        pencere.frameGeometryChanged.connect(zorlaOrtala);
    }
}

// Sinyali dinle
console.log("[AutoCenter] Script yüklendi. Pencere sinyalleri dinleniyor...");
if (workspace.windowAdded) {
    workspace.windowAdded.connect(pencereyiOrtayaKilitle);
} else if (workspace.clientAdded) {
    workspace.clientAdded.connect(pencereyiOrtayaKilitle);
}

// Mevcut açık pencereleri kontrol et (Script sonradan yüklenirse)
const mevcutPencereler = workspace.windowList ? workspace.windowList() : (workspace.clientList ? workspace.clientList() : []);
console.log("[AutoCenter] Mevcut pencere sayısı: " + mevcutPencereler.length);
for (let i = 0; i < mevcutPencereler.length; i++) {
    pencereyiOrtayaKilitle(mevcutPencereler[i]);
}
