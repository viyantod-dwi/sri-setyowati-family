/**
 * Sri Setyowati Memorial Moment
 * Google Apps Script Web App Controller (Code.gs)
 * 
 * Petunjuk Deploy di Google Apps Script (script.google.com):
 * 1. Buka https://script.google.com lalu buat "Project Baru" (New Project).
 * 2. Beri nama project: "Sri Setyowati Memorial Moment".
 * 3. Salin isi file Code.gs ini ke dalam editor Code.gs di Google Apps Script.
 * 4. Buat file HTML baru dengan nama "Index" (klik tombol + di samping File, pilih HTML).
 * 5. Salin seluruh isi file gas/Index.html ke dalam file Index.html di Google Apps Script.
 * 6. Klik tombol "Deploy" (Terapkan) -> "New deployment" (Penerapan baru).
 * 7. Pilih jenis: "Web app" (Aplikasi Web).
 * 8. Atur "Execute as" (Jalankan sebagai): "Me" (Saya).
 * 9. Atur "Who has access" (Siapa yang memiliki akses): "Anyone" (Siapa saja) atau "Only myself" (Hanya saya) untuk konsumsi pribadi.
 * 10. Klik "Deploy", salin link Web App yang diberikan, dan buka di browser atau bagikan ke keluarga!
 */

function doGet(e) {
  var output = HtmlService.createTemplateFromFile('Index').evaluate();
  output.setTitle('Sri Setyowati Memorial Moment')
        .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  return output;
}

/**
 * Optional function to include modular HTML files if preferred
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}
