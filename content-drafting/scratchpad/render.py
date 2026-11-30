import sys
import pypdfium2 as pdfium

pdf_path = sys.argv[1]
start = int(sys.argv[2])
end = int(sys.argv[3])
out_prefix = sys.argv[4]
scale = float(sys.argv[5]) if len(sys.argv) > 5 else 2.2

pdf = pdfium.PdfDocument(pdf_path)
for i in range(start - 1, end):
    page = pdf[i]
    bitmap = page.render(scale=scale)
    pil_image = bitmap.to_pil()
    out_path = f"{out_prefix}_{i+1:04d}.png"
    pil_image.save(out_path)
    print(f"saved {out_path}")
