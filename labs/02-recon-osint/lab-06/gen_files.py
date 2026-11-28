"""Chapter 2, Lab 6: creates two FICTIONAL files that carry revealing metadata: team_photo.jpg and Q1_report.docx.
Needs Pillow:  pip install pillow"""
import zipfile
from PIL import Image

# ---- JPEG with EXIF, including GPS (a public landmark, so no one's real location is involved)
exif = Image.Exif()
exif[0x010F] = "Pixelphone"                 # Make
exif[0x0110] = "PX-9 Pro"                   # Model
exif[0x0131] = "PX Camera 4.2.1"            # Software
exif[0x013B] = "dwhitfield"                 # Artist
exif[0x0132] = "2026:02:14 17:42:09"        # DateTime
gps = exif.get_ifd(0x8825)
gps[1], gps[2] = "N", (48.0, 51.0, 30.24)   # latitude
gps[3], gps[4] = "E", (2.0, 17.0, 40.2)     # longitude
exif[0x8825] = gps
Image.new("RGB", (640, 480), (70, 110, 160)).save("team_photo.jpg", exif=exif)

# ---- Minimal Word document with revealing document properties
files = {
 "[Content_Types].xml": '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>',
 "_rels/.rels": '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>',
 "word/document.xml": '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Q1 report (fictional). Nothing sensitive in the visible text.</w:t></w:r></w:p></w:body></w:document>',
 "docProps/core.xml": '<?xml version="1.0" encoding="UTF-8"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>Q1 report</dc:title><dc:creator>Dana Whitfield</dc:creator><cp:lastModifiedBy>svc-finance</cp:lastModifiedBy><dc:description>Draft saved from \\\\fileserver01\\finance\\Q1-drafts</dc:description><dcterms:created xsi:type="dcterms:W3CDTF">2026-02-10T08:30:00Z</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">2026-02-12T16:45:00Z</dcterms:modified></cp:coreProperties>',
 "docProps/app.xml": '<?xml version="1.0" encoding="UTF-8"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Microsoft Office Word</Application><AppVersion>16.0000</AppVersion><Company>Acme Lab Corp</Company></Properties>',
}
with zipfile.ZipFile("Q1_report.docx", "w", zipfile.ZIP_DEFLATED) as z:
    for name, data in files.items():
        z.writestr(name, data)
print("wrote team_photo.jpg and Q1_report.docx")
