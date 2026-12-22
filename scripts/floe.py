"""Floe Display. Original five-column lettering. Regenerate with fontTools."""
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

# A column is a stack of seven bits, starting at the cap line.
letters = {
    "A": [126, 9, 9, 9, 126], "B": [127, 73, 73, 73, 54],
    "C": [62, 65, 65, 65, 34], "D": [127, 65, 65, 34, 28],
    "E": [127, 73, 73, 65, 65], "F": [127, 9, 9, 1, 1],
    "G": [62, 65, 73, 73, 122], "H": [127, 8, 8, 8, 127],
    "I": [65, 127, 65], "J": [32, 64, 64, 64, 63],
    "K": [127, 8, 20, 34, 65], "L": [127, 64, 64, 64],
    "M": [127, 2, 12, 2, 127], "N": [127, 4, 8, 16, 127],
    "O": [62, 65, 65, 65, 62], "P": [127, 9, 9, 9, 6],
    "Q": [62, 65, 81, 33, 94], "R": [127, 9, 25, 41, 70],
    "S": [38, 73, 73, 73, 50], "T": [1, 1, 127, 1, 1],
    "U": [63, 64, 64, 64, 63], "V": [15, 48, 64, 48, 15],
    "W": [127, 32, 24, 32, 127], "X": [99, 20, 8, 20, 99],
    "Y": [3, 4, 120, 4, 3], "Z": [97, 81, 73, 69, 67],
    "0": [62, 81, 73, 69, 62], "1": [64, 66, 127, 64, 64],
    "2": [98, 81, 73, 73, 70], "3": [34, 65, 73, 73, 54],
    "4": [24, 20, 18, 127, 16], "5": [39, 69, 69, 69, 57],
    "6": [60, 74, 73, 73, 48], "7": [1, 113, 9, 5, 3],
    "8": [54, 73, 73, 73, 54], "9": [6, 73, 73, 41, 30],
    ":": [36], ".": [64], "!": [95], "-": [8, 8, 8],
    " ": [0, 0], "·": [8], "×": [34, 20, 8, 20, 34], "?": [2, 1, 89, 9, 6],
    "/": [96, 16, 8, 4, 3], "+": [8, 8, 62, 8, 8],
}
fb = FontBuilder(1000, isTTF=True)
glyphs = {".notdef": TTGlyphPen(None).glyph()}
widths = {".notdef": (550, 0)}
cmap = {}
for ch, columns in letters.items():
    pen = TTGlyphPen(None)
    key = "u%04X" % ord(ch)
    for x, col in enumerate(columns):
        for y in range(7):
            if col & (1 << y):
                u, v = x * 100 + 25, 600 - y * 100
                pen.moveTo((u, v))
                pen.lineTo((u, v + 119))
                pen.lineTo((u + 146, v + 119))
                pen.lineTo((u + 146, v))
                pen.closePath()
    glyphs[key] = pen.glyph()
    widths[key] = (len(columns) * 100 + 150, 25)
    cmap[ord(ch)] = key
    cmap[ord(ch.lower())] = key
fb.setupGlyphOrder(list(glyphs))
fb.setupCharacterMap(cmap)
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics(widths)
fb.setupHorizontalHeader(ascent=860, descent=-140)
fb.setupNameTable({"familyName":"Floe Display", "styleName":"Regular", "fullName":"Floe Display", "psName":"FloeDisplay"})
fb.setupOS2(sTypoAscender=860, sTypoDescender=-140, usWinAscent=860, usWinDescent=140)
fb.setupPost()
fb.setupMaxp()
fb.font["head"].created = fb.font["head"].modified = 3800000000
fb.save("src/ui/floe.ttf")
