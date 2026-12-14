"""Build the Narvolt Electrical master sourcing list (xlsx)."""
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.comments import Comment

OUT = "/home/user/narvolt/sourcing/Narvolt-Electrical-Master-Sourcing-List.xlsx"

VER = "Verified"
PAT = "Pattern - verify"
TBC = "Supplier to confirm"
TBC_PN = "[PART NO.]"

# ---------------------------------------------------------------- brands
# key: (display name, origin, AU channel, source URL, channel note)
RS = "https://au.rs-online.com"
BRANDS = {
    "ABB": ("ABB", "Switzerland/Sweden", "IPD Group (ABB channel partner; LV motors master distributor) + electrical wholesalers",
            "https://new.abb.com/news/detail/115958/ipd-becomes-abb-australia-low-voltage-motors-master-distributor",
            "IPD is ABB channel partner since 2019 and LV motors master distributor from 1 Jun 2024; also HVAC drives."),
    "Schneider Electric": ("Schneider Electric", "France", "Industrial wholesalers via SE 'Where to buy' locator",
            "https://www.se.com/au/en/work/support/locator/map",
            "SE does not sell direct to most buyers; use the wholesaler locator. Support 13 73 28."),
    "Clipsal": ("Clipsal (Schneider Electric)", "Australia", "Electrical wholesalers (Clipsal wholesaler locator)",
            "https://se.com/au/en/partners/wholesalers", "Clipsal has its own electrical wholesaler locator."),
    "Siemens": ("Siemens", "Germany", "Siemens Australia / authorised partners - confirm; RS stocks LOGO! and SIRIUS",
            "https://au.rs-online.com/web/b/siemens", "No AU authorised distributor list found; ask Siemens AU for partner locator."),
    "Eaton": ("Eaton (Moeller)", "USA/Ireland", "Electrical wholesalers; RS Components AU",
            "https://au.rs-online.com/web/p/mcbs/8473289", "Confirm 240/415 V AU variants (e.g. -NA suffix MCBs)."),
    "Bussmann": ("Eaton Bussmann", "USA", "Swe-Check (authorised AU Bussmann distributor); MMEM/AWM; RS",
            "https://www.swe-check.com.au/pages/bussmann_fuses.php", "BS88 and NH fuse ranges."),
    "Hager": ("Hager", "Germany/France", "All major electrical wholesalers (Hager 'Find wholesaler')",
            "https://hager.com/au/support/downloads/catalogue-downloads", "Catalogue downloads on hager.com/au."),
    "NHP": ("NHP", "Australia", "NHP Electrical Engineering Products (direct + branches)",
            "https://nhp.com.au/About-Us", "Distributes Rockwell/Allen-Bradley, Terasaki, Socomec, Sprecher+Schuh, Fibox."),
    "Terasaki": ("Terasaki", "Japan", "NHP", "https://nhp.com.au/About-Us", "TemBreak MCCB / TemPower ACB."),
    "Allen-Bradley": ("Rockwell Automation / Allen-Bradley", "USA", "NHP (exclusive authorised distributor, South Pacific)",
            "https://nhp.com.au/About-Us", "NHP exclusive since 2009."),
    "Socomec": ("Socomec", "France", "NHP", "https://www.nhp.com.au/Industries-and-Solutions/Solutions/Featured-Products/Sprecher-and-Schuh", "Switch-disconnectors, metering, ATS."),
    "Sprecher+Schuh": ("Sprecher + Schuh", "Switzerland", "NHP", "https://www.nhp.com.au/Industries-and-Solutions/Solutions/Featured-Products/Sprecher-and-Schuh", ""),
    "Lovato": ("Lovato Electric", "Italy", "RS Components AU (1,500+ contactor lines); AU distributor - confirm",
            "https://au.rs-online.com/web/b/lovato/automation-control-gear/", "No named AU distributor found."),
    "Phoenix Contact": ("Phoenix Contact", "Germany", "Phoenix Contact Pty Ltd (direct); MacLean Electrical (DNOW); RS",
            "https://dnow.com/maclean/electrical/mfg/phoenix-contact", "AU office in Parramatta NSW."),
    "Weidmuller": ("Weidmüller", "Germany", "Weidmüller Pty Ltd (Huntingwood NSW); APS Industrial (2019 national distributor - confirm); Pacific Automation (WA); RS",
            "https://apsindustrial.com.au/wp-content/uploads/2019/07/APS-and-Weidm%C3%BCller-National-Distribution-Partners.pdf",
            "AU office stocks 6,000+ lines. APS status is from 2019 - confirm."),
    "WAGO": ("WAGO", "Germany", "WAGO Australia; RS Components AU; electrical wholesalers",
            "https://au.rs-online.com/web/b/wago/connectors/terminal-blocks", ""),
    "Omron": ("Omron", "Japan", "OMRON Electronics Pty Ltd (Sydney/Melbourne/Brisbane) + regional distributors; RS",
            "https://www.factorycontrols.com.au/partners/omron", "Ask Omron AU for the official distributor list."),
    "Mean Well": ("Mean Well", "Taiwan", "ADM Instrument Engineering (Mean Well Australia); RS, Altronics",
            "https://architectureanddesign.com.au/suppliers/adm-instrument-engineering/adm-stocks-and-supports-mean-well-power-supplies",
            "ADM claims sole authorised AU distributor; WISP also claims distributor status - confirm."),
    "Rittal": ("Rittal", "Germany", "Rittal ANZ (direct); RS Components AU",
            "https://www.rittal.com/au-en/LandingPages/New-AX-Plastic-Enclosure-Brochure_Download", "AX plastic replaces KS series in ANZ."),
    "Novaris": ("Novaris", "Australia (Kingston TAS)", "Novaris direct; IPD Group",
            "https://ipd.com.au/novaris-sdd1-100-275-db-surge-diverter-12-5ka-50ka-1-p-1-ph-100ka-60ka-230vac-ts35-ip20-sdd1-100-275", ""),
    "DEHN": ("DEHN", "Germany", "IPD Group", "https://ipdgroup.com.au/about", ""),
    "Danfoss": ("Danfoss", "Denmark", "Danfoss AU online store; Pacific Automation (authorised distributor)",
            "https://store.danfoss.com/au/en/p/132X4446", ""),
    "WEG": ("WEG", "Brazil", "WEG Australia; motor/drive distributors - confirm", "", "Confirm local channel."),
    "TECO": ("TECO", "Taiwan", "TECO Australia - confirm", "", "Confirm local channel."),
    "CMG": ("CMG", "Australia", "CMG Electric Motors - confirm", "", "Australian motor manufacturer; confirm channel."),
    "SEW": ("SEW-Eurodrive", "Germany", "SEW-Eurodrive Pty Ltd (direct) - confirm", "", ""),
    "ifm": ("ifm efector", "Germany", "ifm efector Pty Ltd (direct, online ordering); RS",
            "https://www.ifm.com/locations/australia/mulgrave/ifm-efector-pty-ltd-745-springvale-road-en", "Head office Mulgrave VIC; AU stock."),
    "SICK": ("SICK", "Germany", "SICK Pty Ltd - confirm", "", "Not checked yet."),
    "Pepperl+Fuchs": ("Pepperl+Fuchs", "Germany", "Confirm AU channel", "", ""),
    "Banner": ("Banner Engineering", "USA", "Confirm AU channel", "", ""),
    "Pilz": ("Pilz", "Germany", "Pilz Australia - confirm", "", ""),
    "Finder": ("Finder", "Italy", "Confirm AU channel (wholesalers/RS)", "", ""),
    "Carlo Gavazzi": ("Carlo Gavazzi", "Switzerland/Italy", "Confirm AU channel", "", ""),
    "Puls": ("PULS", "Germany", "Confirm AU channel", "", ""),
    "Moxa": ("Moxa", "Taiwan", "Confirm AU channel", "", ""),
    "Red Lion": ("Red Lion", "USA", "IPD Group", "https://sg.finance.yahoo.com/quote/IPG.AX/profile", ""),
    "Emerson": ("Emerson", "USA", "IPD Group", "https://www.ipd.com.au/featured-products", "CPE200 PAC."),
    "Weintek": ("Weintek", "Taiwan", "Confirm AU channel", "", ""),
    "Mitsubishi": ("Mitsubishi Electric", "Japan", "Confirm AU channel", "", ""),
    "Patlite": ("PATLITE", "Japan", "Confirm AU channel", "", ""),
    "Werma": ("WERMA", "Germany", "Confirm AU channel", "", ""),
    "Kraus & Naimer": ("Kraus & Naimer", "Austria", "Confirm AU channel", "", ""),
    "Olex": ("Olex (Nexans)", "Australia", "Electrical wholesalers", "", "Cable."),
    "Prysmian": ("Prysmian", "Italy/Australia", "Electrical wholesalers", "", "Cable."),
    "Iboco": ("Iboco", "Australia", "Electrical wholesalers", "", "Duct, enclosures, conduit."),
    "Panduit": ("Panduit", "USA", "Electrical wholesalers / data distributors", "", "Duct, ties, labels."),
    "Hylec": ("Hylec", "UK/Australia", "Electrical wholesalers", "", "Polycarbonate enclosures, glands."),
    "Fibox": ("Fibox", "Finland", "NHP", "", ""),
    "Sealcon": ("Sealcon / Hummel / CMP", "Various", "Confirm AU channel", "", "Cable glands."),
    "Janitza": ("Janitza", "Germany", "Confirm AU channel", "", ""),
    "Brady": ("Brady", "USA", "Confirm AU channel", "", "Labelling."),
    "Knipex": ("Knipex / Wiha / Weidmüller tools", "Germany", "Tool distributors", "", ""),
    "Generic": ("House brand / generic", "Various", "Wholesaler or direct import - confirm", "", "Consider own-label for consumables."),
}

PRIORITY = ["Core - hold stock", "Range - order in", "Special order"]

rows = []


def add(group, cat, sub, brand, series, desc, variant="", part=TBC_PN, status=None, src="",
        unit="each", pack=1, alt="", priority="Range - order in", notes=""):
    if status is None:
        status = TBC if part == TBC_PN else PAT
    rows.append(dict(group=group, cat=cat, sub=sub, brand=brand, series=series, desc=desc,
                     variant=variant, part=part, status=status, src=src, unit=unit, pack=pack,
                     alt=alt, priority=priority, notes=notes))


A_RATINGS = [6, 10, 16, 20, 25, 32, 40, 50, 63]
CORE_A = {10, 16, 20, 32}

# =============================================================== 1 CIRCUIT PROTECTION
G = "Circuit protection"
pole_name = {1: "1P", 2: "2P", 3: "3P", 4: "4P"}

# MCBs
for p in (1, 2, 3, 4):
    for a in A_RATINGS:
        core = "Core - hold stock" if (a in CORE_A and p in (1, 3)) else "Range - order in"
        add(G, "Miniature circuit breakers", "MCB C curve", "ABB", "S200 (6 kA)",
            f"MCB {pole_name[p]} C{a} 6 kA", f"{a} A, C curve, {pole_name[p]}", f"S20{p}-C{a}",
            alt="Schneider iC60N / Eaton FAZ", priority=core)
        add(G, "Miniature circuit breakers", "MCB C curve", "Schneider Electric", "Acti9 iC60N (10 kA)",
            f"MCB {pole_name[p]} C{a} 10 kA", f"{a} A, C curve, {pole_name[p]}", f"A9F74{p}{a:02d}",
            alt="ABB S200 / Siemens 5SY", priority=core)
        add(G, "Miniature circuit breakers", "MCB C curve", "Siemens", "5SY6 (6 kA)",
            f"MCB {pole_name[p]} C{a} 6 kA", f"{a} A, C curve, {pole_name[p]}", f"5SY6{p}{a:02d}-7",
            alt="ABB S200")
        add(G, "Miniature circuit breakers", "MCB C curve", "Eaton", "xEffect FAZ (10 kA)",
            f"MCB {pole_name[p]} C{a} 10 kA", f"{a} A, C curve, {pole_name[p]}", f"FAZ-C{a}/{p}",
            alt="ABB S200", notes="AU listings may carry -NA suffix (e.g. FAZ-C6/1-NA).")
        add(G, "Miniature circuit breakers", "MCB C curve", "Clipsal", "MAX4 / MAX6 series",
            f"MCB {pole_name[p]} C{a}", f"{a} A, C curve, {pole_name[p]}", alt="Hager / ABB")
        add(G, "Miniature circuit breakers", "MCB C curve", "Hager", "MCN / NCN series",
            f"MCB {pole_name[p]} C{a}", f"{a} A, C curve, {pole_name[p]}", alt="Clipsal / ABB")
# B and D curve (single brand each, 1P and 3P)
for p in (1, 3):
    for a in A_RATINGS:
        add(G, "Miniature circuit breakers", "MCB B curve", "Schneider Electric", "Acti9 iC60N",
            f"MCB {pole_name[p]} B{a} 10 kA", f"{a} A, B curve", f"A9F73{p}{a:02d}")
        add(G, "Miniature circuit breakers", "MCB D curve", "Schneider Electric", "Acti9 iC60N",
            f"MCB {pole_name[p]} D{a} 10 kA - motor/transformer inrush", f"{a} A, D curve", f"A9F75{p}{a:02d}")
        add(G, "Miniature circuit breakers", "MCB D curve", "ABB", "S200",
            f"MCB {pole_name[p]} D{a} 6 kA", f"{a} A, D curve", f"S20{p}-D{a}")
for a in (80, 100, 125):
    for p in (1, 3):
        add(G, "Miniature circuit breakers", "High-current MCB", "Schneider Electric", "Acti9 C120N",
            f"MCB {pole_name[p]} C{a} 10 kA", f"{a} A", alt="ABB S800")
        add(G, "Miniature circuit breakers", "High-current MCB", "ABB", "S800 high performance",
            f"MCB {pole_name[p]} C{a}", f"{a} A", priority="Special order")
# DC MCBs
for a in (6, 10, 16, 20, 25, 32, 40, 63):
    add(G, "Miniature circuit breakers", "DC MCB (solar/battery/24 VDC)", "ABB", "S800PV / S200 DC",
        f"DC MCB 2P {a} A", f"{a} A DC")
    add(G, "Miniature circuit breakers", "DC MCB (solar/battery/24 VDC)", "Schneider Electric", "Acti9 C60H-DC",
        f"DC MCB 2P {a} A", f"{a} A DC")
# Electronic circuit protection for 24 VDC
for a in (1, 2, 3, 4, 6, 8, 10):
    add(G, "Miniature circuit breakers", "24 VDC electronic circuit breaker", "Phoenix Contact", "CBMC / CAPAROC",
        f"Electronic circuit breaker 24 VDC {a} A", f"{a} A")
add(G, "Miniature circuit breakers", "24 VDC electronic circuit breaker", "Siemens", "SITOP PSE200U",
    "4-channel selectivity module 24 VDC", "3 A / 10 A versions")
add(G, "Miniature circuit breakers", "24 VDC electronic circuit breaker", "Weidmuller", "maxGUARD",
    "Electronic load monitoring 24 VDC", "multi-channel")

# RCBOs
for a in (6, 10, 16, 20, 25, 32, 40):
    core = "Core - hold stock" if a in (10, 16, 20, 32) else "Range - order in"
    add(G, "Residual current protection", "RCBO 1P+N 30 mA", "Clipsal", "RCBO 6 kA",
        f"RCBO 1P+N C{a} 30 mA Type A", f"{a} A", priority=core)
    add(G, "Residual current protection", "RCBO 1P+N 30 mA", "ABB", "DS201",
        f"RCBO 1P+N C{a} 30 mA Type A", f"{a} A", f"DS201 C{a} A30", alt="Clipsal / Hager", priority=core)
    add(G, "Residual current protection", "RCBO 1P+N 30 mA", "Schneider Electric", "Acti9 iDPN Vigi",
        f"RCBO 1P+N C{a} 30 mA", f"{a} A")
    add(G, "Residual current protection", "RCBO 1P+N 30 mA", "Hager", "ADA / ADC series",
        f"RCBO 1P+N C{a} 30 mA", f"{a} A")
    add(G, "Residual current protection", "RCBO 1P+N 30 mA", "Eaton", "FRBmM / mRB4",
        f"RCBO 1P+N C{a} 30 mA", f"{a} A")
for a in (10, 16, 20, 25, 32, 40):
    add(G, "Residual current protection", "RCBO 3P+N 30 mA", "ABB", "DS203NC / DS204",
        f"RCBO 3P+N C{a} 30 mA", f"{a} A")
    add(G, "Residual current protection", "RCBO 3P+N 30 mA", "Clipsal", "4RC 3-pole",
        f"RCBO 3P+N C{a} 30 mA", f"{a} A")
for a in (10, 16, 20):
    add(G, "Residual current protection", "RCBO 1P+N 10 mA", "Hager", "10 mA RCBO",
        f"RCBO 1P+N C{a} 10 mA (patient/special areas)", f"{a} A", priority="Special order")
# RCCBs
for p, a in [(2, 25), (2, 40), (2, 63), (4, 25), (4, 40), (4, 63), (4, 80), (4, 100)]:
    add(G, "Residual current protection", "RCD / RCCB", "ABB", "F200 Type A",
        f"RCCB {p}P {a} A 30 mA Type A", f"{a} A {p}P", f"F20{p} A-{a}/0.03")
    add(G, "Residual current protection", "RCD / RCCB", "Schneider Electric", "Acti9 iID",
        f"RCCB {p}P {a} A 30 mA", f"{a} A {p}P")
    add(G, "Residual current protection", "RCD / RCCB", "Hager", "CD series",
        f"RCCB {p}P {a} A 30 mA", f"{a} A {p}P")
for t in ("Type B (VSD/EV)", "Type F", "300 mA fire protection"):
    add(G, "Residual current protection", "Special RCDs", "ABB", "F200 special",
        f"RCCB 4P 40 A {t}", "40 A 4P", priority="Special order")
add(G, "Residual current protection", "Earth leakage relays", "Schneider Electric", "Vigirex RH",
    "Earth leakage relay with toroid", "adjustable 30 mA-30 A", priority="Special order")
add(G, "Residual current protection", "Earth leakage relays", "Carlo Gavazzi", "ELR series",
    "Earth leakage relay", "adjustable")

# MCCBs
mccb_frames = [
    ("ABB", "Tmax XT1", [16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160]),
    ("ABB", "Tmax XT2", [40, 63, 100, 125, 160]),
    ("ABB", "Tmax XT3", [125, 160, 200, 250]),
    ("ABB", "Tmax XT4", [160, 200, 250]),
    ("ABB", "Tmax XT5", [320, 400, 630]),
    ("Schneider Electric", "ComPacT NSXm", [16, 25, 32, 40, 50, 63, 80, 100, 125, 160]),
    ("Schneider Electric", "ComPacT NSX100-250", [100, 125, 160, 200, 250]),
    ("Schneider Electric", "ComPacT NSX400-630", [400, 500, 630]),
    ("Terasaki", "TemBreak 2 (S125/S160/S250)", [32, 63, 100, 125, 160, 250]),
    ("Terasaki", "TemBreak 2 (S400/S630)", [400, 630]),
    ("Eaton", "NZM1 / NZM2 / NZM3", [40, 63, 100, 125, 160, 250, 400]),
    ("Siemens", "3VA1 / 3VA2", [63, 100, 125, 160, 250, 400, 630]),
    ("Hager", "h3+ P160/P250/P630", [63, 100, 160, 250, 400, 630]),
]
for brand, fr, amps in mccb_frames:
    for a in amps:
        for p in (3, 4):
            add(G, "Moulded case circuit breakers", "MCCB thermal-magnetic / electronic", brand, fr,
                f"MCCB {p}P {a} A", f"{a} A {p}P - specify kA", priority="Special order" if a >= 400 else "Range - order in",
                notes="Confirm breaking capacity (kA) and trip unit when quoting.")
for brand, fr in [("ABB", "Tmax XT"), ("Schneider Electric", "ComPacT NSX"), ("Terasaki", "TemBreak 2")]:
    for acc in ("Shunt trip coil", "Undervoltage release", "Auxiliary contact", "Alarm contact",
                "Rotary handle direct", "Rotary handle door-mounted", "Motor operator", "Terminal shields",
                "Extended terminals", "Plug-in base", "Padlock attachment", "Phase barriers"):
        add(G, "Moulded case circuit breakers", "MCCB accessories", brand, fr, f"{acc} for {fr}", "per frame")
# ACBs
for brand, fr in [("ABB", "SACE Emax 2 (E1.2/E2.2/E4.2/E6.2)"), ("Schneider Electric", "MasterPacT MTZ1/MTZ2/MTZ3"),
                  ("Terasaki", "TemPower 2"), ("Siemens", "3WA"), ("Eaton", "IZMX")]:
    for a in (800, 1250, 1600, 2000, 2500, 3200, 4000):
        add(G, "Air circuit breakers", "ACB fixed / withdrawable", brand, fr, f"ACB 3P/4P {a} A", f"{a} A",
            priority="Special order", notes="Engineered item - quote per project.")
# Fuses
for a in (2, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100):
    add(G, "Fuses & fuse holders", "HRC fuse links BS88 (offset tag)", "Bussmann", "BS88 gG",
        f"HRC fuse link {a} A gG BS88", f"{a} A", pack=10, priority="Core - hold stock" if a in (10, 16, 20, 32, 63) else "Range - order in")
for a in (2, 4, 6, 10, 16, 20, 25, 32):
    add(G, "Fuses & fuse holders", "Cylindrical fuses 10x38", "Bussmann", "10x38 gG",
        f"Cylindrical fuse 10x38 {a} A gG", f"{a} A", pack=10)
    add(G, "Fuses & fuse holders", "Cylindrical fuses 10x38", "Bussmann", "10x38 aM",
        f"Cylindrical fuse 10x38 {a} A aM (motor)", f"{a} A", pack=10)
for size, amps in [("000", [16, 25, 35, 63, 100, 160]), ("00", [63, 100, 125, 160]), ("1", [125, 160, 200, 250]),
                   ("2", [250, 315, 400]), ("3", [400, 500, 630])]:
    for a in amps:
        add(G, "Fuses & fuse holders", f"NH fuse links size {size}", "Bussmann", f"NH{size} gG",
            f"NH fuse link size {size} {a} A gG", f"{a} A", pack=3)
for a in (1, 2, 3.15, 4, 6, 10):
    add(G, "Fuses & fuse holders", "Semiconductor & glass fuses", "Bussmann", "5x20 / 6.3x32 glass",
        f"Glass fuse 5x20 {a} A", f"{a} A", pack=10)
for a in (32, 63, 100):
    add(G, "Fuses & fuse holders", "Semiconductor & glass fuses", "Bussmann", "Semiconductor FWP/170M",
        f"Semiconductor fuse {a} A (VSD/rectifier)", f"{a} A", priority="Special order")
for d in ("DIN fuse holder 10x38 1P", "DIN fuse holder 10x38 1P+N", "DIN fuse holder 10x38 3P",
          "DIN fuse holder 10x38 with blown indicator 1P", "BS88 fuse carrier/base 20 A", "BS88 fuse carrier/base 32 A",
          "BS88 fuse carrier/base 63 A", "BS88 fuse carrier/base 100 A", "NH000 fuse base 1P", "NH00 fuse switch-disconnector 3P",
          "NH1 fuse switch-disconnector 3P", "NH2 fuse switch-disconnector 3P", "NH fuse puller", "Terminal block fuse holder 5x20"):
    add(G, "Fuses & fuse holders", "Fuse holders & bases", "Bussmann" if "Terminal" not in d else "Phoenix Contact",
        "Holders", d, "", priority="Core - hold stock" if "10x38 1P" == d[-8:] else "Range - order in")
# Surge protection - verified Novaris parts from IPD / datasheets
NOV = "https://ipd.com.au/novaris-sdd1-100-275-db-surge-diverter-12-5ka-50ka-1-p-1-ph-100ka-60ka-230vac-ts35-ip20-sdd1-100-275"
add(G, "Surge protection", "SPD Type 1/2 AC", "Novaris", "DINsafe SDD", "Surge diverter 1 ph 275 VAC all-mode, TS35",
    "100 kA", "SDD1-100-275", VER, NOV, priority="Core - hold stock")
add(G, "Surge protection", "SPD Type 1/2 AC", "Novaris", "DINsafe SDD", "Surge diverter 3 ph 275 VAC all-mode",
    "20 kA", "SDD3-20-275", VER, "https://ipd.com.au/surge-diverter-3-phase-20ka-275vac-all-mode-sdd3-20-275", priority="Core - hold stock")
add(G, "Surge protection", "SPD Type 1/2 AC", "Novaris", "DINsafe SDD", "Surge diverter 1 ph 275 VAC",
    "20 kA", "SDD1-20-275", VER, "https://cdn.shopify.com/s/files/1/0751/4813/2648/files/SDD1-20-275.pdf")
add(G, "Surge protection", "SPD Type 1/2 AC", "Novaris", "MultiMOV SD", "Surge diverter 1 ph 275 VAC metal enclosure",
    "150 kA", "SD1-150-275-M", VER, "https://ipd.com.au/surge-diverter-multimov-1-phase-150ka-275vac-metal-enclosure-sd1-150-275-m", priority="Special order")
add(G, "Surge protection", "SPD Type 1/2 AC", "Novaris", "MultiMOV SD", "Surge diverter 1 ph 275 VAC all-mode",
    "200 kA", "SD1-200-275-N", VER, "https://ipd.com.au/surge-diverter-multimov-1-phase-200ka-275vac-all-mode-sd1-200-275-n", priority="Special order")
add(G, "Surge protection", "SPD Type 1/2 AC", "Novaris", "DIN SDN", "Surge diverter 3 ph 275 VAC",
    "100 kA", "SDN3-100-275", VER, "https://cdn.shopify.com/s/files/1/0751/4813/2648/files/SDN3-100-275.pdf")
add(G, "Surge protection", "SPD signal/DC", "Novaris", "SDD3 RPU", "Surge diverter 24 VDC 2-pole with GDT",
    "10 kA 31 V", "SDD3-10-31-RPU", VER, "https://ipd.com.au/10ka-31v-2-pole-surge-diverter-with-common-and-90v-gdt-to-ground-sdd3-10-31-rpu")
add(G, "Surge protection", "SPD signal/DC", "Novaris", "SDD2", "Surge diverter low-voltage DC",
    "40 kA 50 V", "SDD2-40-50", VER, "https://cdn.shopify.com/s/files/1/0751/4813/2648/files/SDD2-40-50-Datasheet.pdf")
add(G, "Surge protection", "SPD with filter", "Novaris", "SFD", "Surge filter DIN 1 ph 32 A",
    "6 kA 32 A", "SFD1-6-32A", VER, "https://cdn.shopify.com/s/files/1/0751/4813/2648/files/SFD1-6-32A.pdf")
for b, s in [("ABB", "OVR T2"), ("Schneider Electric", "Acti9 iPRD / iQuick PRD"), ("Hager", "SPN"),
             ("Clipsal", "Clipsal SPD"), ("DEHN", "DEHNguard"), ("Phoenix Contact", "VAL-MS")]:
    for d in ("1P+N 230 V Type 2", "3P+N 400 V Type 2", "3P+N Type 1+2 combined"):
        add(G, "Surge protection", "SPD Type 1/2 AC", b, s, f"Surge protective device {d}", d)
for d in ("24 VDC signal 2-wire DIN", "RS-485 data line", "Ethernet RJ45 PoE", "4-20 mA loop", "Solar PV 1000 VDC"):
    add(G, "Surge protection", "SPD signal/DC", "Phoenix Contact", "PLUGTRAB / TERMITRAB",
        f"Surge protection {d}", d)
    add(G, "Surge protection", "SPD signal/DC", "DEHN", "BLITZDUCTOR / DEHNpatch", f"Surge protection {d}", d)

# =============================================================== 2 SWITCHING & ISOLATION
G = "Switching & isolation"
for p in (2, 3, 4):
    for a in (20, 35, 50, 63):
        add(G, "Isolators", "Enclosed rotary isolator IP66", "Clipsal", "56 series",
            f"Weatherproof isolating switch {p}P {a} A", f"{a} A {p}P", f"56SW{p}{a}",
            priority="Core - hold stock" if a in (20, 35) and p == 3 else "Range - order in",
            notes="Confirm exact code with Clipsal catalogue - 56 series codes vary by pole/rating.")
for p in (3, 4):
    for a in (16, 25, 32, 40, 63, 80, 100, 125):
        add(G, "Isolators", "Enclosed rotary isolator IP66", "ABB", "OTE / OT enclosed",
            f"Enclosed isolator {p}P {a} A", f"{a} A {p}P")
        add(G, "Isolators", "Enclosed rotary isolator IP66", "Kraus & Naimer", "KG enclosed",
            f"Enclosed isolator {p}P {a} A", f"{a} A {p}P")
        add(G, "Isolators", "Panel-mount switch-disconnector", "ABB", "OT (OT16-OT125)",
            f"Switch-disconnector {p}P {a} A base-mount", f"{a} A {p}P")
        add(G, "Isolators", "Panel-mount switch-disconnector", "Schneider Electric", "TeSys VARIO / Vario",
            f"Switch-disconnector {p}P {a} A", f"{a} A {p}P")
        add(G, "Isolators", "Panel-mount switch-disconnector", "Socomec", "SIRCO",
            f"Load-break switch {p}P {a} A", f"{a} A {p}P")
for a in (160, 200, 250, 315, 400, 630, 800, 1000, 1250):
    add(G, "Isolators", "Large switch-disconnector", "ABB", "OT/OS", f"Switch-disconnector 3P/4P {a} A", f"{a} A",
        priority="Special order")
    add(G, "Isolators", "Large switch-disconnector", "Socomec", "SIRCO / FUSERBLOC", f"Switch-disconnector {a} A", f"{a} A",
        priority="Special order")
for p, a in [(1, 32), (2, 32), (2, 63), (3, 32), (3, 63), (4, 63), (4, 100), (4, 125)]:
    add(G, "Isolators", "DIN isolating switch", "ABB", "SD200 / E200", f"DIN main switch {p}P {a} A", f"{a} A {p}P")
    add(G, "Isolators", "DIN isolating switch", "Schneider Electric", "Acti9 iSW", f"DIN main switch {p}P {a} A", f"{a} A {p}P")
    add(G, "Isolators", "DIN isolating switch", "Clipsal", "MAX9 isolator", f"DIN main switch {p}P {a} A", f"{a} A {p}P")
for d in ("DC isolator 2P 32 A 1000 VDC IP66", "DC isolator 4P 32 A 1000 VDC IP66", "DC isolator 4P 50 A 1200 VDC"):
    add(G, "Isolators", "DC isolators (solar)", "ABB", "OTDC", d, "")
    add(G, "Isolators", "DC isolators (solar)", "Generic", "IMO / Santon equivalents", d, "")
for d in ("Changeover switch 3P 40 A I-0-II", "Changeover switch 4P 63 A", "Changeover switch 4P 125 A",
          "Automatic transfer switch 4P 100 A", "Automatic transfer switch 4P 250 A"):
    add(G, "Changeover & transfer", "Manual / automatic transfer", "Socomec", "COMO / ATyS", d, "", priority="Special order")
    add(G, "Changeover & transfer", "Manual / automatic transfer", "ABB", "OT_C / TruONE", d, "", priority="Special order")
for d in ("Cam switch 2-pole on-off 20 A", "Cam switch 3-pole on-off 20 A", "Cam switch 1-0-2 selector 3P 20 A",
          "Ammeter selector switch", "Voltmeter selector switch", "Star-delta cam switch 25 A", "Forward-off-reverse cam 25 A",
          "Step switch 1-2-3 positions"):
    add(G, "Switches", "Cam switches", "Kraus & Naimer", "CA10 / CG8", d, "")
    add(G, "Switches", "Cam switches", "Sprecher+Schuh", "L-series cam", d, "")
for d in ("Modular contactor 2NO 25 A 230 VAC", "Modular contactor 4NO 25 A 230 VAC", "Modular contactor 4NO 40 A",
          "Modular contactor 4NO 63 A", "Impulse relay 16 A 230 VAC", "Modular time switch digital 1-channel",
          "Modular time switch analogue 24 h", "Astronomical time switch", "Day/night photocell switch",
          "Staircase timer", "Modular 230 V socket outlet DIN", "Modular indicator lamp red/green 230 V",
          "Modular push button DIN", "Modular busbar pin-type 1P 12-way", "Modular busbar pin-type 3P 12-way",
          "Busbar end cap", "Blank DIN chassis cover strip"):
    for b, s in [("Schneider Electric", "Acti9"), ("ABB", "System pro M"), ("Hager", "Modular")]:
        add(G, "Modular DIN devices", "Contactors, timers, accessories", b, s, d, "",
            priority="Core - hold stock" if ("busbar" in d.lower() and b == "Schneider Electric") else "Range - order in")

# =============================================================== 3 MOTOR CONTROL
G = "Motor control"
tesys = [("LC1D09", 9, 4), ("LC1D12", 12, 5.5), ("LC1D18", 18, 7.5), ("LC1D25", 25, 11), ("LC1D32", 32, 15),
         ("LC1D38", 38, 18.5), ("LC1D40A", 40, 18.5), ("LC1D50A", 50, 22), ("LC1D65A", 65, 30),
         ("LC1D80", 80, 37), ("LC1D95", 95, 45)]
for code, a, kw in tesys:
    for coil, cname in (("M7", "220 VAC coil"), ("P7", "230 VAC coil"), ("BD", "24 VDC coil")):
        add(G, "Contactors", "IEC contactors 3P", "Schneider Electric", "TeSys D / Deca",
            f"Contactor 3P {a} A AC-3 ({kw} kW @ 400 V), {cname}", f"{a} A, {cname}", f"{code}{coil}",
            alt="ABB AF / Siemens 3RT2", priority="Core - hold stock" if a <= 32 and coil != "P7" else "Range - order in")
af = [("AF09", 9, 4), ("AF12", 12, 5.5), ("AF16", 18, 7.5), ("AF26", 26, 11), ("AF30", 32, 15), ("AF38", 38, 18.5),
      ("AF40", 40, 18.5), ("AF52", 53, 22), ("AF65", 65, 30), ("AF80", 80, 37), ("AF96", 96, 45)]
for code, a, kw in af:
    for coil, cname in (("13", "100-250 V AC/DC coil"), ("11", "24-60 V AC / 20-60 V DC coil")):
        aux = "-30-10-" if code in ("AF09", "AF12", "AF16", "AF26", "AF30", "AF38") else "-30-11-"
        add(G, "Contactors", "IEC contactors 3P", "ABB", "AF range",
            f"Contactor 3P {a} A AC-3 ({kw} kW @ 400 V), {cname}", f"{a} A, {cname}", f"{code}{aux}{coil}",
            alt="TeSys D / 3RT2", priority="Core - hold stock" if a <= 32 and coil == "13" else "Range - order in",
            notes="Wide-band electronic coil.")
sir = [("3RT2015", "S00", 7, 3), ("3RT2016", "S00", 9, 4), ("3RT2017", "S00", 12, 5.5), ("3RT2018", "S00", 16, 7.5),
       ("3RT2023", "S0", 9, 4), ("3RT2024", "S0", 12, 5.5), ("3RT2025", "S0", 17, 7.5), ("3RT2026", "S0", 25, 11),
       ("3RT2027", "S0", 32, 15), ("3RT2028", "S0", 38, 18.5), ("3RT2035", "S2", 40, 18.5), ("3RT2036", "S2", 50, 22),
       ("3RT2037", "S2", 65, 30), ("3RT2038", "S2", 80, 37)]
for code, size, a, kw in sir:
    for coil, cname in (("AP00", "230 VAC coil"), ("BB40", "24 VDC coil")):
        add(G, "Contactors", "IEC contactors 3P", "Siemens", f"SIRIUS 3RT2 size {size}",
            f"Contactor 3P {a} A AC-3 ({kw} kW @ 400 V), {cname}", f"{a} A, {cname}", f"{code}-1{coil}",
            notes="Screw terminal '-1'; spring '-2'. Aux contact suffix varies (00/01/10).")
for code, a in [("DILM7", 7), ("DILM9", 9), ("DILM12", 12), ("DILM15", 15), ("DILM17", 17), ("DILM25", 25),
                ("DILM32", 32), ("DILM38", 38), ("DILM40", 40), ("DILM50", 50), ("DILM65", 65), ("DILM80", 80), ("DILM95", 95)]:
    add(G, "Contactors", "IEC contactors 3P", "Eaton", "xStart DILM", f"Contactor 3P {a} A AC-3, 230 VAC coil",
        f"{a} A", f"{code}-10(230V50HZ,240V60HZ)")
    add(G, "Contactors", "IEC contactors 3P", "Lovato", "BF series", f"Contactor 3P {a} A AC-3", f"{a} A")
for a in (115, 150, 185, 225, 265, 300, 400, 500):
    add(G, "Contactors", "Large contactors", "ABB", "AF116-AF2650", f"Contactor 3P {a} A", f"{a} A", priority="Special order")
    add(G, "Contactors", "Large contactors", "Schneider Electric", "TeSys F / Giga", f"Contactor 3P {a} A", f"{a} A", priority="Special order")
for d in ("Mini contactor 3P 6 A 1NO 230 VAC", "Mini contactor 3P 9 A 1NO 24 VDC", "Control relay 4NO 230 VAC",
          "Control relay 2NO+2NC 24 VDC", "Capacitor switching contactor 25 kvar", "Capacitor switching contactor 50 kvar",
          "4-pole contactor AC-1 25 A", "4-pole contactor AC-1 40 A", "4-pole contactor AC-1 63 A",
          "DC switching contactor 2P 24 VDC coil"):
    for b, s in [("Schneider Electric", "TeSys"), ("ABB", "AF/B/N"), ("Siemens", "SIRIUS")]:
        add(G, "Contactors", "Mini / control / special contactors", b, s, d, "")
for d in ("Auxiliary contact block 1NO+1NC front", "Auxiliary contact block 2NO+2NC front", "Auxiliary contact side 1NO+1NC",
          "Mechanical interlock", "Reversing wiring kit", "Star-delta wiring kit", "Surge suppressor RC 110-240 VAC",
          "Surge suppressor diode 24 VDC", "Pneumatic timer block on-delay", "Pneumatic timer block off-delay",
          "Coil spare 230 VAC", "Contactor-to-MPCB link module"):
    for b, s in [("Schneider Electric", "TeSys D accessories"), ("ABB", "AF accessories"), ("Siemens", "3RT2 accessories"), ("Eaton", "DILM accessories")]:
        add(G, "Contactors", "Contactor accessories", b, s, d, "",
            priority="Core - hold stock" if (b == "Schneider Electric" and "front" in d) else "Range - order in")
# Overload relays
lrd = [("LRD01", "0.10-0.16"), ("LRD02", "0.16-0.25"), ("LRD03", "0.25-0.40"), ("LRD04", "0.40-0.63"), ("LRD05", "0.63-1.0"),
       ("LRD06", "1.0-1.6"), ("LRD07", "1.6-2.5"), ("LRD08", "2.5-4.0"), ("LRD10", "4-6"), ("LRD12", "5.5-8"),
       ("LRD14", "7-10"), ("LRD16", "9-13"), ("LRD21", "12-18"), ("LRD22", "16-24"), ("LRD32", "23-32")]
for code, rng in lrd:
    add(G, "Overload relays", "Thermal overload relay", "Schneider Electric", "TeSys LRD", f"Thermal overload relay {rng} A, class 10",
        f"{rng} A", code, priority="Core - hold stock" if code in ("LRD08", "LRD10", "LRD12", "LRD14", "LRD16", "LRD21") else "Range - order in")
for rng in ("0.1-0.16", "0.25-0.4", "0.63-1", "1-1.4", "1.3-1.8", "1.7-2.4", "2.2-3.1", "2.8-4", "3.5-5", "4.5-6.3",
            "6-8.5", "7.6-10", "10-13", "13-16", "16-20", "20-24", "24-30", "30-38"):
    add(G, "Overload relays", "Thermal overload relay", "ABB", "TF42 / TF65", f"Thermal overload relay {rng} A", f"{rng} A")
for rng in ("0.32-1.25", "1-4", "3-12", "6-25", "12-50", "25-100"):
    add(G, "Overload relays", "Electronic overload relay", "Siemens", "SIRIUS 3RB3", f"Electronic overload relay {rng} A", f"{rng} A")
    add(G, "Overload relays", "Electronic overload relay", "ABB", "EF19 / EF45", f"Electronic overload relay {rng} A", f"{rng} A")
add(G, "Overload relays", "Motor management", "Schneider Electric", "TeSys T / TeSys island", "Motor management relay with comms", "", priority="Special order")
add(G, "Overload relays", "Motor management", "ABB", "UMC100.3", "Universal motor controller", "", priority="Special order")
# MPCBs
gv2 = [("GV2ME01", "0.1-0.16"), ("GV2ME02", "0.16-0.25"), ("GV2ME03", "0.25-0.4"), ("GV2ME04", "0.4-0.63"),
       ("GV2ME05", "0.63-1"), ("GV2ME06", "1-1.6"), ("GV2ME07", "1.6-2.5"), ("GV2ME08", "2.5-4"), ("GV2ME10", "4-6.3"),
       ("GV2ME14", "6-10"), ("GV2ME16", "9-14"), ("GV2ME20", "13-18"), ("GV2ME21", "17-23"), ("GV2ME22", "20-25"), ("GV2ME32", "24-32")]
for code, rng in gv2:
    add(G, "Motor protection circuit breakers", "MPCB pushbutton", "Schneider Electric", "TeSys GV2ME",
        f"Motor circuit breaker {rng} A", f"{rng} A", code,
        priority="Core - hold stock" if code in ("GV2ME07", "GV2ME08", "GV2ME10", "GV2ME14", "GV2ME16", "GV2ME20") else "Range - order in")
    add(G, "Motor protection circuit breakers", "MPCB rotary", "Schneider Electric", "TeSys GV2P",
        f"Motor circuit breaker rotary {rng} A", f"{rng} A", code.replace("ME", "P"))
ms = ["0.16", "0.25", "0.4", "0.63", "1.0", "1.6", "2.5", "4.0", "6.3", "10", "12", "16", "20", "25", "32"]
for m in ms:
    add(G, "Motor protection circuit breakers", "MPCB rotary", "ABB", "MS132", f"Manual motor starter, max {m} A", f"up to {m} A", f"MS132-{m}")
    add(G, "Motor protection circuit breakers", "MPCB rotary", "Eaton", "PKZM0", f"Motor protective circuit breaker, max {m} A",
        f"up to {m} A", f"PKZM0-{m}".replace(".0", "") if m.endswith(".0") else f"PKZM0-{m}")
s00 = [("0AA10", "0.11-0.16"), ("0CA10", "0.18-0.25"), ("0EA10", "0.28-0.4"), ("0GA10", "0.45-0.63"), ("0JA10", "0.7-1"),
       ("1AA10", "1.1-1.6"), ("1CA10", "1.8-2.5"), ("1EA10", "2.8-4"), ("1GA10", "4.5-6.3"), ("1HA10", "5.5-8"),
       ("1JA10", "7-10"), ("1KA10", "9-12.5"), ("4AA10", "10-16")]
for c, rng in s00:
    add(G, "Motor protection circuit breakers", "MPCB rotary", "Siemens", "SIRIUS 3RV2 size S00",
        f"Motor starter protector {rng} A", f"{rng} A", f"3RV2011-{c}")
for rng in ("20-25", "28-36", "36-45", "45-63", "57-75", "70-90", "80-100"):
    add(G, "Motor protection circuit breakers", "MPCB larger frames", "Schneider Electric", "TeSys GV3 / GV4", f"Motor circuit breaker {rng} A", f"{rng} A")
    add(G, "Motor protection circuit breakers", "MPCB larger frames", "ABB", "MS165", f"Manual motor starter {rng} A", f"{rng} A")
for d in ("Auxiliary contact front 1NO+1NC", "Auxiliary contact side 2NO", "Fault signalling contact",
          "Undervoltage release 230 VAC", "Shunt trip 230 VAC", "3-phase busbar 2 starters", "3-phase busbar 4 starters",
          "Busbar feeder terminal", "Enclosure IP55 for MPCB", "Door-mount rotary handle", "Padlockable handle"):
    for b, s in [("Schneider Electric", "GV2 accessories"), ("ABB", "MS132 accessories"), ("Siemens", "3RV2 accessories")]:
        add(G, "Motor protection circuit breakers", "MPCB accessories", b, s, d, "")
# Starters
for kw in (0.37, 0.75, 1.5, 2.2, 3, 4, 5.5, 7.5):
    add(G, "Starters", "DOL starter enclosed", "Schneider Electric", "TeSys LE1", f"Enclosed DOL starter {kw} kW 400 V", f"{kw} kW")
    add(G, "Starters", "DOL starter enclosed", "NHP", "NHP enclosed starters", f"Enclosed DOL starter {kw} kW", f"{kw} kW")
for kw in (7.5, 11, 15, 18.5, 22, 30, 37, 45, 55):
    add(G, "Starters", "Star-delta starter", "Schneider Electric", "TeSys LE3", f"Star-delta starter {kw} kW enclosed", f"{kw} kW", priority="Special order")
for kw in (0.37, 0.75, 1.5, 2.2, 3, 4, 5.5, 7.5):
    add(G, "Starters", "Compact starter / reversing", "Siemens", "SIRIUS 3RA2", f"Reversing combination starter {kw} kW", f"{kw} kW")
# Soft starters
for kw in (4, 7.5, 11, 15, 18.5, 22, 30, 37, 45, 55, 75, 90, 110, 160):
    add(G, "Soft starters", "Soft starter 400 V", "ABB", "PSR (to 55 kW) / PSE (to 160 kW)", f"Soft starter {kw} kW 400 V", f"{kw} kW",
        priority="Special order" if kw > 55 else "Range - order in")
    add(G, "Soft starters", "Soft starter 400 V", "Schneider Electric", "Altivar ATS22 / ATS480", f"Soft starter {kw} kW 400 V", f"{kw} kW",
        priority="Special order" if kw > 55 else "Range - order in")
    add(G, "Soft starters", "Soft starter 400 V", "Siemens", "SIRIUS 3RW30/3RW40/3RW52", f"Soft starter {kw} kW 400 V", f"{kw} kW",
        priority="Special order" if kw > 55 else "Range - order in")
    add(G, "Soft starters", "Soft starter 400 V", "Danfoss", "VLT MCD 200 / MCD 600", f"Soft starter {kw} kW 400 V", f"{kw} kW", priority="Special order")
# Motor-related relays
for d in ("Phase failure/sequence relay 3-phase 400 V", "Phase + under/over voltage relay", "Motor thermistor (PTC) relay",
          "Current monitoring relay", "Pump liquid level relay (conductive)", "Insulation monitoring relay (IT systems)"):
    add(G, "Monitoring relays", "Phase, voltage, current, level", "Schneider Electric", "Zelio Control RM22/RM35", d, "",
        priority="Core - hold stock" if d.startswith("Phase failure") else "Range - order in")
    add(G, "Monitoring relays", "Phase, voltage, current, level", "Carlo Gavazzi", "DPA/DPB/DUB", d, "")
    add(G, "Monitoring relays", "Phase, voltage, current, level", "Omron", "K8DT / K8DS / 61F", d, "")
add(G, "Monitoring relays", "Phase, voltage, current, level", "Phoenix Contact", "EMD", "Monitoring relay range", "")

# =============================================================== 4 DRIVES & MOTORS
G = "Drives & motors"
v20 = [(0.37, "13-7UV0"), (0.55, "15-5UV0"), (0.75, "17-5UV0"), (1.1, "21-1UV0"), (1.5, "21-5UV0"), (2.2, "22-2UV0"),
       (3.0, "23-0UV0"), (4.0, "24-0UV0"), (5.5, "25-5UV0"), (7.5, "27-5UV0"), (11, "31-1UV0"), (15, "31-5UV0")]
for kw, c in v20:
    add(G, "Variable speed drives", "General purpose VSD 3 ph 400 V", "Siemens", "SINAMICS V20",
        f"VSD {kw} kW 3 ph 400 V IP20", f"{kw} kW", f"6SL3210-5BE{c}",
        priority="Core - hold stock" if kw in (0.75, 1.5, 2.2, 4.0, 7.5) else "Range - order in")
atv320 = [(0.37, "U04"), (0.55, "U06"), (0.75, "U07"), (1.1, "U11"), (1.5, "U15"), (2.2, "U22"), (3.0, "U30"),
          (4.0, "U40"), (5.5, "U55"), (7.5, "U75"), (11, "D11"), (15, "D15")]
for kw, c in atv320:
    add(G, "Variable speed drives", "Machine VSD 3 ph 400 V", "Schneider Electric", "Altivar Machine ATV320 compact",
        f"VSD {kw} kW 3 ph 400 V compact", f"{kw} kW", f"ATV320{c}N4C",
        priority="Core - hold stock" if kw in (0.75, 1.5, 2.2, 4.0) else "Range - order in")
for kw, c in [(0.18, "018"), (0.37, "037"), (0.55, "055"), (0.75, "075"), (1.5, "U15"), (2.2, "U22")]:
    add(G, "Variable speed drives", "Single-phase input VSD 240 V", "Schneider Electric", "Altivar ATV12",
        f"VSD {kw} kW 1 ph 240 V in / 3 ph out", f"{kw} kW", f"ATV12H{c}M2",
        priority="Core - hold stock" if kw in (0.75, 1.5) else "Range - order in")
abb580 = [(0.75, "02A6"), (1.1, "03A3"), (1.5, "04A0"), (2.2, "05A6"), (3, "07A2"), (4, "09A4"), (5.5, "12A6"),
          (7.5, "017A"), (11, "025A"), (15, "032A"), (18.5, "038A"), (22, "045A")]
for kw, c in abb580:
    add(G, "Variable speed drives", "General purpose VSD 3 ph 400 V", "ABB", "ACS580-01",
        f"VSD {kw} kW 3 ph 400 V IP21", f"{kw} kW", f"ACS580-01-{c}-4")
for kw in (0.37, 0.75, 1.5, 2.2, 4, 5.5, 7.5, 11, 15, 22):
    add(G, "Variable speed drives", "Machine VSD", "ABB", "ACS180 / ACS380", f"Machinery VSD {kw} kW 400 V", f"{kw} kW")
    add(G, "Variable speed drives", "Pump & fan VSD (HVAC)", "ABB", "ACH580", f"HVAC VSD {kw} kW 400 V", f"{kw} kW")
    add(G, "Variable speed drives", "Pump & fan VSD (HVAC)", "Danfoss", "VLT HVAC Drive FC 102", f"HVAC VSD {kw} kW 400 V", f"{kw} kW")
    add(G, "Variable speed drives", "Pump & fan VSD (HVAC)", "Schneider Electric", "Altivar Process ATV630", f"Process VSD {kw} kW 400 V", f"{kw} kW")
    add(G, "Variable speed drives", "High-performance VSD", "Danfoss", "VLT AutomationDrive FC 302", f"VSD {kw} kW 400 V", f"{kw} kW",
        notes="Example AU store listing: 132X4446 (FC-302 2.2 kW IP55).")
    add(G, "Variable speed drives", "High-performance VSD", "Siemens", "SINAMICS G120C / G120X", f"VSD {kw} kW 400 V", f"{kw} kW")
    add(G, "Variable speed drives", "General purpose VSD 3 ph 400 V", "Eaton", "DC1 / DG1", f"VSD {kw} kW 400 V", f"{kw} kW")
    add(G, "Variable speed drives", "General purpose VSD 3 ph 400 V", "WEG", "CFW500", f"VSD {kw} kW 400 V", f"{kw} kW")
add(G, "Variable speed drives", "High-performance VSD", "Danfoss", "VLT AutomationDrive FC 302",
    "VSD FC-302 2.2 kW 3 ph 380-500 VAC IP55", "2.2 kW", "132X4446", VER, "https://store.danfoss.com/au/en/p/132X4446")
for kw in (30, 37, 45, 55, 75, 90, 110, 132, 160):
    add(G, "Variable speed drives", "Large VSD", "ABB", "ACS880 / ACS580", f"VSD {kw} kW 400 V", f"{kw} kW", priority="Special order")
for d in ("Keypad / remote panel", "Door-mount keypad kit", "EMC filter", "Input line reactor", "Output dV/dt filter",
          "Sine filter", "Braking resistor", "Fieldbus module Ethernet/IP", "Fieldbus module PROFINET", "Fieldbus module Modbus TCP",
          "I/O extension module", "Safe torque off (STO) module", "PC commissioning cable/adapter"):
    for b, s in [("ABB", "ACS drive options"), ("Schneider Electric", "Altivar options"), ("Siemens", "SINAMICS options"), ("Danfoss", "VLT options")]:
        add(G, "Variable speed drives", "Drive accessories & options", b, s, d, "")
# Motors
for kw in (0.18, 0.25, 0.37, 0.55, 0.75, 1.1, 1.5, 2.2, 3, 4, 5.5, 7.5, 11, 15, 18.5, 22, 30, 37, 45, 55):
    for poles in (2, 4):
        add(G, "Electric motors", f"3 ph IE3 motor {poles}-pole", "WEG", "W22 IE3", f"Motor {kw} kW {poles}-pole 415 V B3 foot mount",
            f"{kw} kW {poles}P", priority="Range - order in" if kw <= 7.5 else "Special order",
            notes="Confirm frame size, mounting (B3/B5/B35), MEPS compliance.")
        add(G, "Electric motors", f"3 ph IE3 motor {poles}-pole", "ABB", "M2BAX / M3BP", f"Motor {kw} kW {poles}-pole 415 V B3",
            f"{kw} kW {poles}P", priority="Range - order in" if kw <= 7.5 else "Special order")
    add(G, "Electric motors", "3 ph IE3 motor 4-pole", "TECO", "AEEV / Max-E3", f"Motor {kw} kW 4-pole 415 V", f"{kw} kW 4P")
    add(G, "Electric motors", "3 ph IE3 motor 4-pole", "CMG", "SGA / GAA", f"Motor {kw} kW 4-pole 415 V", f"{kw} kW 4P")
for kw in (0.18, 0.37, 0.55, 0.75, 1.1, 1.5, 2.2):
    add(G, "Electric motors", "1 ph motor 240 V", "CMG", "Single-phase CSCR", f"Single-phase motor {kw} kW 4-pole 240 V", f"{kw} kW")
    add(G, "Electric motors", "1 ph motor 240 V", "WEG", "Single-phase", f"Single-phase motor {kw} kW 4-pole 240 V", f"{kw} kW")
for kw in (0.18, 0.37, 0.75, 1.5, 2.2, 4, 7.5):
    add(G, "Electric motors", "Geared motors", "SEW", "R/F/K/S series", f"Geared motor {kw} kW - ratio to suit", f"{kw} kW", priority="Special order")
for d in ("Servo drive 0.4 kW", "Servo drive 1 kW", "Servo drive 2 kW", "Servo motor 0.4 kW", "Servo motor 1 kW",
          "Servo motor 2 kW", "Servo power cable 5 m", "Servo encoder cable 5 m"):
    add(G, "Servo & motion", "Servo systems", "Schneider Electric", "Lexium 28 / 32", d, "", priority="Special order")
    add(G, "Servo & motion", "Servo systems", "Omron", "1S series", d, "", priority="Special order")
    add(G, "Servo & motion", "Servo systems", "Siemens", "SINAMICS V90", d, "", priority="Special order")

# =============================================================== 5 CONTROL & RELAYS
G = "Control & relays"
for code, d in [("MY2N-GS AC230", "Plug-in relay DPDT 230 VAC with LED"), ("MY2N-GS DC24", "Plug-in relay DPDT 24 VDC with LED"),
                ("MY4N-GS AC230", "Plug-in relay 4PDT 230 VAC with LED"), ("MY4N-GS DC24", "Plug-in relay 4PDT 24 VDC with LED"),
                ("LY2N AC240", "Power relay DPDT 10 A 240 VAC"), ("LY2N DC24", "Power relay DPDT 10 A 24 VDC"),
                ("G2R-1-SN DC24", "PCB relay SPDT 10 A 24 VDC"), ("PYF14A-E", "Socket for MY4 DIN"), ("PYF08A-E", "Socket for MY2 DIN"),
                ("G2RV-SR500 DC24", "Slim relay SPDT 24 VDC with socket")]:
    add(G, "Relays", "General purpose plug-in relays", "Omron", code.split()[0].split("-")[0], d, "", code,
        priority="Core - hold stock" if ("DC24" in code or "PYF" in code) else "Range - order in")
for code, d in [("RXM2AB2P7", "Miniature relay 2CO 230 VAC"), ("RXM2AB2BD", "Miniature relay 2CO 24 VDC"),
                ("RXM4AB2P7", "Miniature relay 4CO 230 VAC"), ("RXM4AB2BD", "Miniature relay 4CO 24 VDC"),
                ("RXZE2M114M", "Socket for RXM 4CO"), ("RSB1A120BD", "Interface relay 1CO 12 A 24 VDC")]:
    add(G, "Relays", "General purpose plug-in relays", "Schneider Electric", "Zelio Relay RXM/RSB", d, "", code)
for code, d in [("40.52.9.024.0000", "PCB/plug-in relay 2CO 8 A 24 VDC"), ("55.34.8.230.0040", "Miniature relay 4CO 230 VAC"),
                ("38.51.7.024.0050", "Slim interface relay 1CO 24 VDC"), ("95.05", "Socket for 40.52"), ("94.04", "Socket for 55.34")]:
    add(G, "Relays", "General purpose plug-in relays", "Finder", code.split(".")[0] + " series", d, "", code)
add(G, "Relays", "Slim interface relays", "Phoenix Contact", "PLC-INTERFACE", "Relay module 1CO 24 VDC 6 mm",
    "24 VDC", "2966171", PAT, priority="Core - hold stock", notes="Already in website sample catalogue.")
for d in ("Relay module 1CO 230 VAC 6 mm", "Solid-state relay module 24 VDC in/out 3 A", "Relay module 2CO 24 VDC 14 mm",
          "Bridge 10-way for 6 mm relays", "Marker strip for relay modules"):
    add(G, "Relays", "Slim interface relays", "Phoenix Contact", "PLC-INTERFACE / RIFLINE", d, "")
    add(G, "Relays", "Slim interface relays", "Weidmuller", "TERMSERIES", d, "")
for a in (10, 25, 40, 50, 75):
    add(G, "Relays", "Solid state relays", "Carlo Gavazzi", "RM1A / RGS", f"Solid state relay 1 ph {a} A zero-cross 24-280 VAC", f"{a} A")
    add(G, "Relays", "Solid state relays", "Omron", "G3NA / G3PE", f"Solid state relay {a} A", f"{a} A")
add(G, "Relays", "Solid state relays", "Generic", "SSR heatsinks", "Heatsink for panel SSR, DIN mount", "")
for d, s in [("Multifunction timer relay 1CO 24-240 V", "Omron H3DT / Schneider RE22 / Finder 80.01"),
             ("On-delay timer 2CO 24-240 V", "Omron H3Y / Finder 85"),
             ("Star-delta timer", "Schneider RE17 / Omron H3DT-G"),
             ("Plug-in analogue timer 8-pin", "Omron H3CR"),
             ("Digital counter/timer 48x48", "Omron H7CX / H5CX"),
             ("Cyclic timer (repeat cycle)", "Finder 80.11")]:
    for b in ("Omron", "Schneider Electric", "Finder"):
        add(G, "Timers & counters", "Timer relays", b, s, d, "", priority="Core - hold stock" if (b == "Omron" and "Multifunction" in d) else "Range - order in")
for d in ("Temperature controller 48x48 PID relay out", "Temperature controller 48x48 PID SSR out", "Temperature controller DIN-rail",
          "Thermocouple type K probe", "PT100 RTD probe 3-wire", "Process indicator 4-20 mA 48x96", "Signal isolator/converter 4-20 mA",
          "Universal signal converter DIN", "Loop-powered display"):
    add(G, "Process control", "Temperature & signal", "Omron", "E5CC / E5EC / K3HB", d, "")
    add(G, "Process control", "Temperature & signal", "Phoenix Contact", "MINI MCR / MACX", d, "") if "converter" in d or "isolator" in d else None
    add(G, "Process control", "Temperature & signal", "Red Lion", "PAX / CUB", d, "") if "indicator" in d or "display" in d else None

# =============================================================== 6 AUTOMATION (PLC/HMI)
G = "Automation"
for code, d in [("6ED1052-1MD08-0BA1", "LOGO! 8 base module 12/24 RCE with display"),
                ("6ED1052-1FB08-0BA1", "LOGO! 8 base module 230 RCE with display"),
                ("6ED1052-2MD08-0BA1", "LOGO! 8 base 12/24 RCEo (no display)"),
                ("6ED1055-1MB00-0BA2", "LOGO! DM8 12/24R expansion 4DI/4DO"),
                ("6ED1055-1FB00-0BA2", "LOGO! DM8 230R expansion"),
                ("6ED1055-1MM00-0BA2", "LOGO! AM2 analogue input expansion")]:
    add(G, "PLCs & logic controllers", "Logic relays / nano PLC", "Siemens", "LOGO! 8", d, "", code,
        priority="Core - hold stock" if "1MD08-0BA1" in code else "Range - order in",
        notes="Check current generation (8.3/8.4) suffix.")
add(G, "PLCs & logic controllers", "Logic relays / nano PLC", "Siemens", "LOGO!", "LOGO! module (example RS listing)", "",
    "8GK9731-0KK50", VER, "https://au.rs-online.com/web/b/siemens", notes="Seen on RS AU listing as LOGO! logic module.")
for d in ("Zelio Logic 12 I/O 24 VDC", "Zelio Logic 20 I/O 24 VDC", "Zelio Logic 20 I/O 230 VAC"):
    add(G, "PLCs & logic controllers", "Logic relays / nano PLC", "Schneider Electric", "Zelio Logic SR2/SR3", d, "")
for d in ("easyE4 base 12/24 VDC", "easyE4 base 230 VAC", "easyE4 I/O expansion"):
    add(G, "PLCs & logic controllers", "Logic relays / nano PLC", "Eaton", "easyE4", d, "")
for code, d in [("6ES7211-1AE40-0XB0", "S7-1200 CPU 1211C DC/DC/DC"), ("6ES7212-1AE40-0XB0", "S7-1200 CPU 1212C DC/DC/DC"),
                ("6ES7214-1AG40-0XB0", "S7-1200 CPU 1214C DC/DC/DC"), ("6ES7214-1BG40-0XB0", "S7-1200 CPU 1214C AC/DC/RLY"),
                ("6ES7215-1AG40-0XB0", "S7-1200 CPU 1215C DC/DC/DC"), ("6ES7223-1PL32-0XB0", "SM1223 16DI/16DO relay"),
                ("6ES7231-4HD32-0XB0", "SM1231 4AI"), ("6ES7232-4HD32-0XB0", "SM1232 4AO")]:
    add(G, "PLCs & logic controllers", "Compact PLC", "Siemens", "SIMATIC S7-1200", d, "", code,
        priority="Core - hold stock" if "1214C DC" in d else "Range - order in", notes="Check G2 successor availability.")
for d in ("S7-1500 CPU 1511-1 PN", "S7-1500 CPU 1513-1 PN", "ET 200SP interface module PN", "ET 200SP DI 8x24 VDC", "ET 200SP DQ 8x24 VDC"):
    add(G, "PLCs & logic controllers", "Modular PLC / remote I/O", "Siemens", "S7-1500 / ET 200SP", d, "", priority="Special order")
for d in ("M221 16 I/O relay Ethernet", "M221 24 I/O relay Ethernet", "M221 40 I/O transistor", "M241 24 I/O", "M251 Ethernet logic controller",
          "TM3 digital expansion 16DI", "TM3 digital expansion 16DO relay", "TM3 analogue 4AI"):
    add(G, "PLCs & logic controllers", "Compact PLC", "Schneider Electric", "Modicon M221/M241/M251", d, "")
for d in ("Micro820 20 I/O", "Micro850 24 I/O", "Micro850 48 I/O", "CompactLogix 5380 L306ER", "Point I/O adapter EtherNet/IP"):
    add(G, "PLCs & logic controllers", "Compact PLC", "Allen-Bradley", "Micro800 / CompactLogix", d, "", priority="Special order" if "Compact" in d else "Range - order in")
for d in ("CP2E 30 I/O relay (CP2E-N30DR-A)", "CP2E 40 I/O", "NX1P2 machine controller", "NJ101 machine controller"):
    add(G, "PLCs & logic controllers", "Compact PLC", "Omron", "CP2E / NX1P2 / NJ", d, "")
for d in ("FX5U 32 I/O", "FX5UC 32 I/O", "iQ-R CPU"):
    add(G, "PLCs & logic controllers", "Compact PLC", "Mitsubishi", "MELSEC iQ-F / iQ-R", d, "", priority="Special order")
add(G, "PLCs & logic controllers", "PAC", "Emerson", "PACSystems CPE200", "Programmable automation controller", "", priority="Special order")
for d in ("4.3 in touch HMI", "7 in touch HMI", "10 in touch HMI", "12 in touch HMI", "15 in touch HMI"):
    add(G, "HMIs", "Operator panels", "Siemens", "SIMATIC HMI Basic/Comfort (KTP/TP)", d, "",
        "6AV2123-2GB03-0AX0" if d.startswith("7") else TBC_PN, notes="6AV2123-2GB03-0AX0 = KTP700 Basic (verify).")
    add(G, "HMIs", "Operator panels", "Schneider Electric", "Harmony GTU/STU/ST6", d, "")
    add(G, "HMIs", "Operator panels", "Weintek", "cMT / MT8000iE", d, "")
    add(G, "HMIs", "Operator panels", "Omron", "NB / NA", d, "")
for d in ("Industrial PC box", "Edge gateway with Node-RED", "Remote access router 4G", "Panel PC 15 in"):
    add(G, "Industrial PCs & IIoT", "Gateways & IPCs", "Red Lion", "FlexEdge / Crimson", d, "", priority="Special order")
    add(G, "Industrial PCs & IIoT", "Gateways & IPCs", "Moxa", "UC / OnCell", d, "", priority="Special order")
for d in ("Programming cable USB", "PLC software licence (quote)", "Memory card", "Battery backup module"):
    for b in ("Siemens", "Schneider Electric", "Omron"):
        add(G, "PLCs & logic controllers", "Accessories & software", b, "Accessories", d, "")

# =============================================================== 7 SENSORS & SAFETY
G = "Sensors & safety"
for size in ("M8", "M12", "M18", "M30"):
    for out in ("PNP NO", "NPN NO"):
        for conn in ("2 m cable", "M12 connector"):
            for b, s in [("ifm", "efector IG/IF/IE"), ("Omron", "E2E / E2B"), ("SICK", "IME/IMB"), ("Pepperl+Fuchs", "NBB/NBN")]:
                add(G, "Proximity sensors", f"Inductive {size}", b, s, f"Inductive prox {size} {out} {conn}",
                    f"{size} {out}", priority="Core - hold stock" if (size in ("M12", "M18") and out == "PNP NO" and conn == "M12 connector" and b == "ifm") else "Range - order in")
for size in ("M18", "M30"):
    for b, s in [("ifm", "KG/KI capacitive"), ("Omron", "E2K"), ("SICK", "CM")]:
        add(G, "Proximity sensors", f"Capacitive {size}", b, s, f"Capacitive sensor {size} PNP", size)
for typ in ("Diffuse (energetic)", "Background suppression", "Retro-reflective polarised", "Through-beam pair", "Fibre-optic amplifier"):
    for b, s in [("ifm", "O5/O6/O8"), ("SICK", "W4 / W12 / W16"), ("Omron", "E3Z / E3FA"), ("Banner", "Q4X / QS18"), ("Pepperl+Fuchs", "ML100 / R100")]:
        add(G, "Photoelectric sensors", typ, b, s, f"Photoelectric sensor {typ}, PNP, M8/M12", "")
for d in ("Ultrasonic sensor M18 analogue", "Ultrasonic sensor M30 analogue", "Laser distance sensor", "Colour/contrast sensor",
          "Encoder incremental 1024 ppr", "Encoder absolute multiturn", "Magnetic cylinder sensor T-slot", "Radar level sensor"):
    for b in ("ifm", "SICK", "Pepperl+Fuchs"):
        add(G, "Specialty sensors", "Distance, encoder, level", b, "Range", d, "")
for d in ("Pressure transmitter 0-10 bar 4-20 mA", "Pressure switch with display", "Temperature transmitter PT100 4-20 mA",
          "Flow sensor (calorimetric)", "Level switch vibrating fork", "Electromagnetic flow meter"):
    add(G, "Process sensors", "Pressure, temperature, flow, level", "ifm", "PN / PT / TA / SI / LMT", d, "")
    add(G, "Process sensors", "Pressure, temperature, flow, level", "SICK", "PBS / TBS / FFU", d, "")
for d in ("M12 4-pin cable straight 2 m", "M12 4-pin cable straight 5 m", "M12 4-pin cable right-angle 5 m", "M12 4-pin cable 10 m",
          "M8 3-pin cable 2 m", "M8 3-pin cable 5 m", "M12 field-wireable connector", "M12 Y-splitter",
          "IO-Link master 8-port", "Passive sensor distribution box 8-port"):
    for b, s in [("ifm", "EVC / EVT"), ("Phoenix Contact", "SAC"), ("Weidmuller", "SAI")]:
        add(G, "Sensor cables & IO-Link", "Connectivity", b, s, d, "",
            priority="Core - hold stock" if (b == "ifm" and "4-pin cable straight" in d) else "Range - order in")
for d in ("Safety relay E-stop/door 2 ch 24 VDC", "Safety relay with time delay", "Configurable safety relay",
          "Safety light curtain 14 mm 300 mm", "Safety light curtain 30 mm 600 mm", "Safety laser scanner",
          "Safety interlock switch tongue", "Safety interlock with guard locking", "Non-contact safety switch (RFID)",
          "E-stop pull-wire switch", "Two-hand control station", "Safety mat controller"):
    for b, s in [("Pilz", "PNOZ / PSEN / PIT"), ("Schneider Electric", "Preventa XPS / XCS"), ("Omron", "G9SE / F3SG / D40A"),
                 ("SICK", "deTec / i10 / STR1"), ("Phoenix Contact", "PSR")]:
        if b == "SICK" and "relay" in d:
            continue
        if b == "Phoenix Contact" and "relay" not in d:
            continue
        add(G, "Machine safety", "Safety relays & devices", b, s, d, "",
            priority="Core - hold stock" if (d.startswith("Safety relay E-stop") and b in ("Pilz", "Schneider Electric")) else "Range - order in")

# =============================================================== 8 POWER SUPPLIES
G = "Power supplies"
mw = []
for w in (15, 30, 60, 100, 150):
    mw.append(("HDR", f"HDR-{w}-24", f"Ultra-slim step-shape DIN PSU {w} W 24 VDC"))
for w in (20, 40, 60, 100):
    mw.append(("MDR", f"MDR-{w}-24", f"DIN PSU {w} W 24 VDC"))
for w in (75, 120, 240, 480):
    mw.append(("NDR", f"NDR-{w}-24", f"Industrial DIN PSU {w} W 24 VDC"))
for w in (75, 120, 240, 480, 960):
    mw.append(("SDR", f"SDR-{w}-24", f"DIN PSU with PFC {w} W 24 VDC"))
for w in (120, 150, 240, 480):
    mw.append(("EDR", f"EDR-{w}-24", f"Economical DIN PSU {w} W 24 VDC"))
for v in (12, 48):
    for w in (60, 120, 240):
        mw.append(("HDR/NDR", f"{'HDR' if w == 60 else 'NDR'}-{w}-{v}", f"DIN PSU {w} W {v} VDC"))
mw += [("DRC", "DRC-60A", "DIN PSU with UPS/battery charger 60 W 13.8 V"), ("DRC", "DRC-100B", "DIN PSU with UPS/battery charger 100 W 27.6 V"),
       ("DRC", "DRC-180B", "DIN PSU with UPS/battery charger 180 W 27.6 V"), ("DR-RDN", "DR-RDN20", "Redundancy module 20 A"),
       ("DDR", "DDR-60G-24", "DC-DC converter DIN 60 W 9-36 V in, 24 V out"), ("LRS", "LRS-100-24", "Enclosed PSU 100 W 24 V (panel mount)"),
       ("LRS", "LRS-350-24", "Enclosed PSU 350 W 24 V (panel mount)"), ("HLG", "HLG-150H-24A", "LED driver IP65 150 W 24 V")]
for series, code, d in mw:
    core = code in ("HDR-60-24", "SDR-120-24", "SDR-240-24", "NDR-120-24", "NDR-240-24", "SDR-480-24")
    add(G, "DIN rail power supplies", "Mean Well", "Mean Well", series, d, code.split("-")[1] + " W" if code.split("-")[1].isdigit() else "",
        code, priority="Core - hold stock" if core else "Range - order in",
        src="https://www.meanwellaustralia.com.au/", notes="Model name is Mean Well's published code; confirm AU stock with ADM.")
for code, d in [("S8VK-G06024", "DIN PSU 60 W 24 VDC"), ("S8VK-G12024", "DIN PSU 120 W 24 VDC"),
                ("S8VK-G24024", "DIN PSU 240 W 24 VDC"), ("S8VK-G48024", "DIN PSU 480 W 24 VDC"),
                ("S8VK-C06024", "Cost-effective DIN PSU 60 W 24 VDC"), ("S8VK-C12024", "Cost-effective DIN PSU 120 W 24 VDC")]:
    add(G, "DIN rail power supplies", "Omron", "Omron", "S8VK", d, "", code)
for d in ("QUINT4 PSU 1 ph 24 VDC 5 A", "QUINT4 PSU 1 ph 24 VDC 10 A", "QUINT4 PSU 1 ph 24 VDC 20 A", "QUINT4 PSU 3 ph 24 VDC 20 A",
          "UNO PSU 24 VDC 60 W", "UNO PSU 24 VDC 100 W", "UNO PSU 24 VDC 240 W", "QUINT UPS 24 VDC 10 A", "QUINT redundancy module",
          "Battery module 24 VDC 3.4 Ah"):
    add(G, "DIN rail power supplies", "Phoenix Contact", "Phoenix Contact", "QUINT4 / UNO / TRIO", d, "",
        "2904601" if d == "QUINT4 PSU 1 ph 24 VDC 10 A" else TBC_PN, notes="2904601 already in website sample catalogue.")
for d in ("SITOP PSU100S 24 V 2.5 A", "SITOP PSU100S 24 V 5 A", "SITOP PSU100S 24 V 10 A", "SITOP PSU8200 24 V 20 A 3 ph", "SITOP UPS1600"):
    add(G, "DIN rail power supplies", "Siemens", "Siemens", "SITOP", d, "")
for d in ("CS5 24 V 5 A", "CS10 24 V 10 A", "QS10 24 V 10 A", "QS20 24 V 20 A", "QT20 3 ph 24 V 20 A"):
    add(G, "DIN rail power supplies", "PULS", "Puls", "DIMENSION C/Q", d, "")
for d in ("PRO ECO 24 V 5 A", "PRO ECO 24 V 10 A", "PRO MAX 24 V 20 A", "PRO top 24 V 10 A"):
    add(G, "DIN rail power supplies", "Weidmüller", "Weidmuller", "PRO series", d, "")
for va in (63, 100, 160, 250, 400, 630, 1000):
    add(G, "Control transformers", "Control transformer 415/240-24 V", "Generic", "Tortech / Ergon / equivalent",
        f"Control transformer {va} VA 415-240/24 V", f"{va} VA", priority="Core - hold stock" if va in (100, 250) else "Range - order in")
for d in ("DIN UPS 24 VDC 5 A with battery", "Rack UPS 1 kVA (control room)", "Line-interactive UPS 750 VA"):
    add(G, "UPS", "UPS & battery backup", "Schneider Electric", "APC / Phaseo", d, "", priority="Special order")

# =============================================================== 9 TERMINALS & WIRING
G = "Terminals & wiring"
pc_ut = [("UT 2,5", "3044076", "2.5 mm²", "grey"), ("UT 4", "3044103", "4 mm²", "grey"), ("UT 6", "3044131", "6 mm²", "grey"),
         ("UT 10", "3044160", "10 mm²", "grey"), ("UT 16", "3044199", "16 mm²", "grey"), ("UT 35", "3044225", "35 mm²", "grey"),
         ("UT 2,5 BU", "3044077", "2.5 mm²", "blue"), ("UT 4 BU", "3044106", "4 mm²", "blue"),
         ("UT 2,5-PE", "3044092", "2.5 mm²", "green-yellow earth"), ("UT 4-PE", "3044119", "4 mm²", "green-yellow earth"),
         ("UT 6-PE", "3044144", "6 mm²", "green-yellow earth"), ("UT 2,5-TWIN", TBC_PN, "2.5 mm²", "grey 3-conductor"),
         ("UT 2,5-MT", TBC_PN, "2.5 mm²", "knife-disconnect"), ("UT 4-HESI", TBC_PN, "4 mm²", "fuse terminal 5x20"),
         ("UTTB 2,5", TBC_PN, "2.5 mm²", "double-level")]
for name, code, xs, col in pc_ut:
    add(G, "Terminal blocks", "Screw terminal blocks", "Phoenix Contact", "CLIPLINE UT", f"Terminal block {name} {xs} {col}",
        xs, code, pack=50, priority="Core - hold stock" if name in ("UT 2,5", "UT 4", "UT 2,5 BU", "UT 2,5-PE", "UT 4-PE", "UT 6") else "Range - order in")
for name, code, xs in [("PT 2,5", "3209510", "2.5 mm²"), ("PT 4", "3211757", "4 mm²"), ("PT 6", "3211813", "6 mm²"),
                       ("PT 2,5-PE", "3209536", "2.5 mm² earth"), ("PT 4-PE", "3211766", "4 mm² earth")]:
    add(G, "Terminal blocks", "Push-in terminal blocks", "Phoenix Contact", "CLIPLINE PT", f"Push-in terminal block {name}", xs, code, pack=50)
for name, code, xs in [("WDU 2.5", "1020000000", "2.5 mm²"), ("WDU 4", "1020100000", "4 mm²"), ("WDU 6", "1020200000", "6 mm²"),
                       ("WDU 10", "1020300000", "10 mm²"), ("WDU 16", "1020400000", "16 mm²"), ("WDU 35", "1020500000", "35 mm²"),
                       ("WPE 2.5", "1010000000", "2.5 mm² earth"), ("WPE 4", "1010100000", "4 mm² earth"), ("WPE 10", "1010300000", "10 mm² earth"),
                       ("WAP 2.5-10 end plate", "1050000000", "end plate"), ("WEW 35/2 end bracket", "1061200000", "end bracket")]:
    add(G, "Terminal blocks", "Screw terminal blocks", "Weidmuller", "W-Series", f"Terminal {name}", xs, code, pack=100 if "WDU 2.5" in name else 50,
        priority="Core - hold stock" if name in ("WDU 2.5", "WDU 4", "WPE 2.5") else "Range - order in")
for name, d in [("A2C 2.5", "Push-in terminal 2.5 mm²"), ("A2C 4", "Push-in terminal 4 mm²"), ("A2C 2.5 PE", "Push-in earth 2.5 mm²"),
                ("ZDU 2.5", "Tension clamp 2.5 mm²")]:
    add(G, "Terminal blocks", "Push-in terminal blocks", "Weidmuller", "A-Series / Z-Series", d, name)
for code, d in [("2002-1201", "Push-in CAGE CLAMP 2.5 mm² grey"), ("2002-1204", "Push-in CAGE CLAMP 2.5 mm² blue"),
                ("2002-1207", "Push-in CAGE CLAMP 2.5 mm² earth"), ("2004-1201", "Push-in 4 mm² grey"), ("2006-1201", "Push-in 6 mm² grey"),
                ("2002-1291", "End and intermediate plate 2002"), ("249-117", "End stop screwless"), ("221-412", "Lever connector 2-conductor"),
                ("221-413", "Lever connector 3-conductor"), ("221-415", "Lever connector 5-conductor")]:
    add(G, "Terminal blocks", "Spring / lever connectors", "WAGO", "TOPJOB S / 221", d, "", code, pack=100 if "221" in code else 50,
        src="https://au.rs-online.com/web/b/wago/connectors/terminal-blocks" if "221" in code else "",
        priority="Core - hold stock" if code in ("221-413", "221-415", "2002-1201") else "Range - order in")
for d in ("End cover for UT 2.5-10", "End clamp E/UK", "Plug-in bridge FBS 2-5", "Plug-in bridge FBS 3-5", "Plug-in bridge FBS 10-5",
          "Marker strip ZB 5 numbered 1-10", "Marker strip ZB 6 numbered 1-10", "Partition plate", "Test plug", "Group marker carrier",
          "Distribution block 2-pole 80 A", "Distribution block 4-pole 125 A", "Distribution block 4-pole 160 A",
          "Neutral link 12-way", "Earth bar 12-way", "Earth bar 24-way", "PTVFIX distribution block 12x2.5 blue"):
    code = TBC_PN
    status = None
    src = ""
    if d.startswith("PTVFIX"):
        code, status, src = "1019609", VER, "https://www.phoenixcontact.com/en-au/products/distribution-block-ptvfix-612x25-bu-1019609"
    if d == "End clamp E/UK":
        code = "1201442"
    if d == "Plug-in bridge FBS 2-5":
        code = "3030161"
    add(G, "Terminal blocks", "Terminal accessories & distribution blocks", "Phoenix Contact", "CLIPLINE accessories", d, "",
        code, status, src, pack=50 if "bridge" in d or "End" in d else 1,
        priority="Core - hold stock" if any(k in d for k in ("End cover", "End clamp", "FBS 2-5", "Earth bar 12", "Neutral link")) else "Range - order in")
for xs in ("0.5", "0.75", "1.0", "1.5", "2.5", "4", "6", "10", "16", "25", "35"):
    add(G, "Ferrules & lugs", "Insulated bootlace ferrules", "Weidmuller", "H-series", f"Insulated ferrule {xs} mm²", f"{xs} mm²",
        unit="pack", pack=500 if float(xs) <= 2.5 else 100, priority="Core - hold stock" if xs in ("0.75", "1.0", "1.5", "2.5", "4", "6") else "Range - order in")
for xs in ("0.5", "0.75", "1.0", "1.5", "2.5"):
    add(G, "Ferrules & lugs", "Twin ferrules", "Weidmuller", "H-series twin", f"Twin ferrule 2x{xs} mm²", f"2x{xs} mm²", unit="pack", pack=100)
for xs in ("1.5", "2.5", "4", "6", "10", "16", "25", "35", "50", "70", "95", "120"):
    for hole in ("M5", "M6", "M8", "M10"):
        if float(xs) >= 50 and hole == "M5":
            continue
        if float(xs) <= 4 and hole == "M10":
            continue
        add(G, "Ferrules & lugs", "Tubular copper lugs", "Generic", "Cembre / Utilux / equivalent", f"Copper tube lug {xs} mm² {hole}",
            f"{xs} mm² {hole}", unit="pack", pack=100 if float(xs) <= 16 else 25)
for d in ("Insulated ring terminal red 1.5 mm² M4", "Insulated ring terminal blue 2.5 mm² M5", "Insulated ring terminal yellow 6 mm² M6",
          "Insulated fork terminal blue M4", "Insulated pin terminal blue", "Female spade 6.3 mm blue", "Male spade 6.3 mm blue",
          "Butt splice blue", "Heat-shrink butt splice"):
    add(G, "Ferrules & lugs", "Pre-insulated terminals", "Generic", "Utilux / equivalent", d, "", unit="pack", pack=100)

# =============================================================== 10 ENCLOSURES & CLIMATE
G = "Enclosures & climate"
add(G, "Enclosures", "Steel compact enclosure", "Rittal", "AX steel", "Compact steel enclosure 500 W, 300 D (per RS listing)", "",
    "1350000", VER, "https://au.rs-online.com/web/p/general-purpose-enclosures/2023911",
    notes="RS AU describes 1350000 as AX compact steel 500 mm wide x 300 mm deep - confirm height.")
add(G, "Enclosures", "Steel terminal box", "Rittal", "KX steel", "Steel wall box (per RS listing)", "", "1510000", VER,
    "https://au.rs-online.com/web/p/wall-boxes/2023852", notes="RS lists KX 1510000 - confirm dimensions.")
for h, w, d in [(300, 300, 210), (400, 300, 210), (400, 400, 210), (500, 400, 210), (500, 500, 210), (600, 400, 250),
                (600, 600, 250), (760, 600, 300), (800, 600, 300), (1000, 800, 300), (1200, 800, 300), (1200, 1200, 400)]:
    add(G, "Enclosures", "Steel wall-mount enclosure IP66", "Rittal", "AX steel", f"Wall-mount steel enclosure {h}x{w}x{d} mm IP66",
        f"{h}x{w}x{d}", priority="Core - hold stock" if (h, w) in ((400, 300), (600, 400), (800, 600)) else "Range - order in",
        notes="Size list from common AX range - confirm exact AX sizes and part nos.")
    add(G, "Enclosures", "Steel wall-mount enclosure IP66", "Schneider Electric", "Spacial S3D", f"Wall-mount steel enclosure {h}x{w}x{d} mm", f"{h}x{w}x{d}")
    add(G, "Enclosures", "Steel wall-mount enclosure IP66", "NHP", "NHP / Fibox steel", f"Wall-mount steel enclosure {h}x{w}x{d} mm", f"{h}x{w}x{d}")
for h, w, d in [(1800, 600, 400), (1800, 800, 500), (2000, 600, 500), (2000, 800, 500), (2000, 1200, 600)]:
    add(G, "Enclosures", "Floor-standing enclosure", "Rittal", "VX25", f"Floor-standing enclosure {h}x{w}x{d} mm", f"{h}x{w}x{d}", priority="Special order")
    add(G, "Enclosures", "Floor-standing enclosure", "Schneider Electric", "Spacial SF", f"Floor-standing enclosure {h}x{w}x{d} mm", f"{h}x{w}x{d}", priority="Special order")
for h, w, d in [(120, 80, 55), (160, 160, 90), (200, 120, 75), (250, 200, 130), (300, 200, 130), (360, 254, 165), (400, 300, 165)]:
    add(G, "Enclosures", "Polycarbonate enclosure IP66/67", "Hylec", "Polycarbonate", f"Polycarbonate enclosure {h}x{w}x{d} mm grey/clear lid", f"{h}x{w}x{d}")
    add(G, "Enclosures", "Polycarbonate enclosure IP66/67", "Fibox", "ARCA / CAB", f"Polycarbonate enclosure {h}x{w}x{d} mm", f"{h}x{w}x{d}")
    add(G, "Enclosures", "Polycarbonate enclosure IP66/67", "Rittal", "AX plastic", f"Plastic compact enclosure approx {h}x{w}x{d} mm", f"{h}x{w}x{d}",
        notes="AX plastic replaces KS in ANZ.")
for d in ("Stainless 316 wall-mount enclosure 400x300x200", "Stainless 316 wall-mount enclosure 600x400x250",
          "Stainless 316 wall-mount enclosure 800x600x300"):
    add(G, "Enclosures", "Stainless steel enclosure", "Rittal", "AX stainless", d, "", priority="Special order")
for d in ("Mounting plate galvanised (to suit)", "Swing frame", "Door stay", "Plinth 100 mm", "Lifting eyes set", "Wall-mount brackets set",
          "Gland plate blank", "Document pocket A4", "Door switch / light switch", "LED enclosure light 24 VDC", "LED enclosure light 230 VAC",
          "Padlock handle", "Keys (No. 3524 / 92268 / double-bit)", "Earth strap kit", "Rain canopy", "Drip shield",
          "Sun shield (outdoor)", "Inspection window kit"):
    add(G, "Enclosure accessories", "Mounting & fit-out", "Rittal", "System accessories", d, "",
        priority="Core - hold stock" if d.startswith(("Mounting plate", "Earth strap", "Keys")) else "Range - order in")
for d in ("Filter fan 24 m³/h 230 V 116x116", "Filter fan 55 m³/h 230 V 148x148", "Filter fan 105 m³/h 230 V 204x204",
          "Filter fan 180 m³/h 230 V 255x255", "Outlet filter (matching)", "Replacement filter mats", "Filter fan 24 VDC 55 m³/h",
          "Enclosure heater 50 W", "Enclosure heater 100 W fan-assisted", "Thermostat NC (heater)", "Thermostat NO (fan)",
          "Hygrostat", "Thermostat + hygrostat combined", "Cooling unit wall-mount 500 W", "Cooling unit wall-mount 1000 W",
          "Cooling unit roof-mount 1500 W", "Air-to-air heat exchanger 50 W/K", "Condensate evaporator", "Breather/drain plug IP66"):
    for b, s in [("Rittal", "Blue e / TopTherm"), ("Schneider Electric", "ClimaSys")]:
        add(G, "Climate control", "Fans, heaters, thermostats, cooling", b, s, d, "",
            priority="Core - hold stock" if (b == "Rittal" and d.startswith(("Filter fan 55", "Filter fan 105", "Thermostat", "Replacement filter"))) else
            ("Special order" if "Cooling unit" in d or "exchanger" in d else "Range - order in"))
add(G, "Climate control", "Fans, heaters, thermostats, cooling", "Rittal", "SK 3110", "Thermostat (example code)", "", "3110000",
    notes="SK 3110.000 commonly listed as Rittal thermostat - verify.")

# =============================================================== 11 CABLE & MANAGEMENT
G = "Cable & management"
for xs in ("0.5", "0.75", "1.0", "1.5", "2.5", "4", "6", "10", "16", "25", "35"):
    for col in ("black", "blue", "grey", "white", "red", "brown", "green-yellow"):
        if float(xs) > 6 and col not in ("black", "green-yellow", "grey", "brown", "blue"):
            continue
        if float(xs) <= 1.0 and col in ("brown", "red") and xs == "0.5":
            continue
        add(G, "Cable", "Single-core flexible panel wire (V90/H07V-K)", "Olex", "Panel wire", f"Flexible panel wire {xs} mm² {col}",
            f"{xs} mm² {col}", unit="100 m roll",
            priority="Core - hold stock" if xs in ("0.75", "1.0", "1.5", "2.5", "4", "6") and col in ("black", "blue", "grey", "green-yellow") else "Range - order in",
            alt="Prysmian / Nexans / Electra")
for cores in (2, 3, 4, 5, 7, 12, 19, 25):
    for xs in ("0.5", "0.75", "1.5"):
        add(G, "Cable", "Multicore control cable (numbered cores)", "Prysmian", "Control flex", f"Control cable {cores}C x {xs} mm² numbered",
            f"{cores}x{xs}", unit="metre")
for cores, xs in [(2, "1.5"), (2, "2.5"), (3, "1.5"), (3, "2.5"), (4, "2.5"), (4, "4"), (4, "6"), (4, "10"), (4, "16"), (5, "2.5")]:
    add(G, "Cable", "Orange circular / TPS", "Olex", "Orange circular PVC", f"Orange circular {cores}C+E {xs} mm²", f"{cores}C {xs}", unit="100 m roll")
for xs in ("1.5", "2.5", "4", "6", "10"):
    add(G, "Cable", "VSD screened cable", "Prysmian", "EMC screened VSD", f"VSD cable 3C+E {xs} mm² screened", xs, unit="metre")
for d in ("Instrument cable 1 pair 0.75 screened", "Instrument cable 2 pair 0.75 screened", "Instrument cable 4 pair 0.75 OS",
          "Cat6 industrial PUR cable", "PROFINET/Ethernet green PUR cable", "RS-485 data cable 1 pair", "Thermocouple extension type K",
          "Fire-rated cable 2C+E 2.5", "Solar DC cable 4 mm² red", "Solar DC cable 6 mm² black"):
    add(G, "Cable", "Instrument, data & special", "Prysmian", "Range", d, "", unit="metre")
for w, h in [(25, 25), (25, 40), (25, 60), (40, 40), (40, 60), (40, 80), (60, 60), (60, 80), (80, 80), (80, 100), (100, 100), (120, 100)]:
    add(G, "Cable management", "Slotted wiring duct", "Iboco", "Slotted duct grey", f"Slotted duct {w}W x {h}H mm 2 m length", f"{w}x{h}",
        unit="2 m length", priority="Core - hold stock" if (w, h) in ((25, 60), (40, 60), (60, 80), (80, 80)) else "Range - order in",
        alt="Panduit Panduct")
    add(G, "Cable management", "Slotted wiring duct", "Panduit", "Panduct Type G", f"Slotted duct {w}W x {h}H mm", f"{w}x{h}", unit="2 m length")
for d in ("DIN rail TS35 7.5 mm slotted 1 m", "DIN rail TS35 15 mm 1 m", "DIN rail TS35 7.5 mm unslotted 2 m", "DIN rail TS32 G-type",
          "Mini DIN rail TS15", "End stop for TS35 (screw)"):
    code = "1201714" if "7.5 mm slotted 1 m" in d else TBC_PN
    add(G, "Cable management", "DIN rail", "Phoenix Contact", "NS 35", d, "", code,
        priority="Core - hold stock" if "7.5" in d or "End stop" in d else "Range - order in",
        notes="1201714 = NS 35/7.5 PERF 2000 mm on some listings - verify length.")
for lng, w in [(100, 2.5), (150, 3.6), (200, 4.8), (300, 4.8), (370, 7.6), (540, 7.6)]:
    for col in ("black UV", "natural"):
        add(G, "Cable management", "Cable ties", "Panduit", "Pan-Ty", f"Cable tie {lng} x {w} mm {col}", f"{lng} mm", unit="pack", pack=100,
            priority="Core - hold stock" if lng in (150, 200, 300) else "Range - order in")
for d in ("Stainless cable tie 200 mm", "Stainless cable tie 360 mm", "Adhesive tie mount 20 mm", "Spiral wrap 10 mm",
          "Braided sleeving 12 mm", "Hinge harness clamp", "Edge protection grommet strip", "Cable marker sleeves 0-9 kit",
          "Wire marker heat-shrink printable", "Heat shrink 3:1 adhesive kit", "Heat shrink 2:1 6.4 mm black 1.2 m",
          "Heat shrink 2:1 12.7 mm black 1.2 m", "Insulation tape 18 mm black", "Insulation tape green-yellow", "Self-amalgamating tape"):
    add(G, "Cable management", "Ties, sleeves, markers, tape", "Panduit" if "tie" in d.lower() or "marker" in d.lower() else "Generic",
        "Range", d, "", unit="pack")
for size in ("M16", "M20", "M25", "M32", "M40", "M50", "M63"):
    for mat in ("Nylon IP68", "Brass IP68", "EMC brass", "Stainless 316"):
        add(G, "Cable glands", "Cable glands metric", "Sealcon", "Sealcon / Hummel / CMP", f"Cable gland {size} {mat}", f"{size} {mat}",
            unit="each", pack=10 if mat == "Nylon IP68" else 1,
            priority="Core - hold stock" if mat == "Nylon IP68" and size in ("M16", "M20", "M25", "M32") else "Range - order in")
    add(G, "Cable glands", "Locknuts & plugs", "Sealcon", "Accessories", f"Locknut {size} nylon", size, pack=10)
    add(G, "Cable glands", "Locknuts & plugs", "Sealcon", "Accessories", f"Blanking plug {size} IP68", size, pack=10)
for d in ("Conduit 20 mm grey rigid 4 m", "Conduit 25 mm grey rigid 4 m", "Corrugated conduit 20 mm 25 m",
          "Flexible liquid-tight conduit 20 mm", "Conduit gland 20 mm", "Saddle 20 mm"):
    add(G, "Cable management", "Conduit", "Iboco", "Conduit", d, "")

# =============================================================== 12 METERING & POWER QUALITY
G = "Metering & power quality"
for d in ("DIN kWh meter 1 ph 100 A direct", "DIN kWh meter 3 ph 100 A direct", "DIN kWh meter 3 ph CT-connected",
          "Multifunction power meter 96x96 Modbus", "Multifunction power meter 96x96 Ethernet", "Power quality analyser panel-mount",
          "Analogue ammeter 72x72 (CT)", "Analogue voltmeter 72x72 0-500 V", "Digital panel meter 3 ph V/A",
          "Hour run meter 230 VAC", "Hour run meter 24 VDC"):
    for b, s in [("Schneider Electric", "iEM / PowerLogic PM5000"), ("Socomec", "COUNTIS / DIRIS"), ("ABB", "EQ meters B23/B24 / M4M"),
                 ("Janitza", "UMG")]:
        if b == "Janitza" and ("kWh" in d or "Analogue" in d or "Hour" in d):
            continue
        add(G, "Energy & power meters", "Meters", b, s, d, "")
for prim in (50, 100, 150, 200, 300, 400, 600, 800, 1000, 1600, 2000):
    add(G, "Current transformers", "CT /5 A class 1", "Socomec", "TCB / TCR", f"Current transformer {prim}/5 A class 1", f"{prim}/5",
        priority="Core - hold stock" if prim in (100, 200, 400) else "Range - order in")
for d in ("Split-core CT 100/5", "Split-core CT 200/5", "Rogowski coil flexible", "CT shorting terminal block"):
    add(G, "Current transformers", "Split-core & accessories", "Socomec", "Range", d, "")
for kvar in (5, 10, 12.5, 15, 25, 30, 50):
    add(G, "Power factor correction", "Capacitors & controllers", "Schneider Electric", "VarPlus Can", f"PFC capacitor {kvar} kvar 415 V", f"{kvar} kvar", priority="Special order")
add(G, "Power factor correction", "Capacitors & controllers", "Schneider Electric", "VarLogic", "PFC controller 6-step", "", priority="Special order")
add(G, "Power factor correction", "Capacitors & controllers", "Schneider Electric", "VarLogic", "PFC controller 12-step", "", priority="Special order")

# =============================================================== 13 INDUSTRIAL NETWORKING
G = "Industrial networking"
for d in ("Unmanaged switch 5-port 10/100", "Unmanaged switch 8-port 10/100", "Unmanaged switch 5-port gigabit",
          "Managed switch 8-port gigabit", "Managed switch 8-port + 2 SFP", "PoE switch 4-port", "SFP module multimode",
          "Serial-to-Ethernet server 1-port RS-485", "Modbus RTU-TCP gateway", "Media converter Ethernet-fibre",
          "Wireless access point industrial", "4G cellular router industrial"):
    for b, s in [("Moxa", "EDS / NPort / MGate"), ("Phoenix Contact", "FL SWITCH / FL COMSERVER"), ("Siemens", "SCALANCE")]:
        add(G, "Ethernet & fieldbus", "Switches, gateways, converters", b, s, d, "",
            priority="Core - hold stock" if (d.startswith("Unmanaged switch 5-port 10/100") and b == "Moxa") else "Range - order in")
for d in ("RJ45 field-assembly connector Cat6A", "M12 D-coded to RJ45 patch cable 2 m", "Patch cable Cat6 industrial 1 m",
          "Patch cable Cat6 industrial 3 m", "PROFIBUS connector 90°", "PROFIBUS cable (per m)", "DIN-rail patch panel 6-port",
          "Keystone RJ45 coupler panel-mount IP67"):
    add(G, "Ethernet & fieldbus", "Connectors & patch", "Phoenix Contact", "VS / FL / SUBCON", d, "")
    add(G, "Ethernet & fieldbus", "Connectors & patch", "Weidmuller", "IE series", d, "")

# =============================================================== 14 SIGNALLING & PILOT DEVICES
G = "Signalling & pilot devices"
xb5 = [("XB5AA31", "Pushbutton 22 mm flush green 1NO plastic"), ("XB5AA42", "Pushbutton 22 mm flush red 1NC plastic"),
       ("XB5AA21", "Pushbutton 22 mm flush black 1NO plastic"), ("XB5AA61", "Pushbutton 22 mm flush blue 1NO (reset)"),
       ("XB5AS8442", "Emergency stop 40 mm turn-release 1NC plastic"), ("XB5AD21", "Selector 2-position stay-put 1NO"),
       ("XB5AD33", "Selector 3-position stay-put 2NO"), ("XB5AW33M5", "Illuminated pushbutton green 230 VAC 1NO+1NC"),
       ("XB5AVM3", "Pilot light green LED 230 VAC"), ("XB5AVM4", "Pilot light red LED 230 VAC"), ("XB5AVM5", "Pilot light amber LED 230 VAC"),
       ("XB5AVB3", "Pilot light green LED 24 V"), ("XB5AVB4", "Pilot light red LED 24 V"), ("XB5AVB5", "Pilot light amber LED 24 V")]
for code, d in xb5:
    add(G, "Pilot devices 22 mm", "Plastic bezel (Harmony XB5)", "Schneider Electric", "Harmony XB5", d, "", code,
        priority="Core - hold stock" if code in ("XB5AA31", "XB5AA42", "XB5AS8442", "XB5AVB3", "XB5AVB4", "XB5AVM3", "XB5AVM4") else "Range - order in")
xb4 = [("XB4BA31", "Pushbutton metal flush green 1NO"), ("XB4BA42", "Pushbutton metal flush red 1NC"),
       ("XB4BS8442", "Emergency stop 40 mm metal turn-release 1NC"), ("XB4BD21", "Selector metal 2-position 1NO"),
       ("XB4BD33", "Selector metal 3-position 2NO"), ("XB4BVM3", "Pilot light metal green 230 VAC"), ("XB4BVB4", "Pilot light metal red 24 V")]
for code, d in xb4:
    add(G, "Pilot devices 22 mm", "Metal bezel (Harmony XB4)", "Schneider Electric", "Harmony XB4", d, "", code)
for d in ("Pushbutton green 1NO", "Pushbutton red 1NC", "E-stop 40 mm 1NC", "Selector 2-position", "Selector 3-position",
          "Pilot light LED green 24 V", "Pilot light LED red 24 V", "Pilot light LED white 230 V", "Key selector 2-position",
          "Potentiometer 22 mm 10 kΩ", "Contact block 1NO", "Contact block 1NC", "Legend plate holder", "E-stop legend 60 mm yellow"):
    for b, s in [("Eaton", "RMQ-Titan M22"), ("ABB", "Modular 22 mm / Compact"), ("Siemens", "SIRIUS ACT 3SU1")]:
        add(G, "Pilot devices 22 mm", "Pushbuttons, lights, selectors", b, s, d, "",
            priority="Core - hold stock" if (b == "Eaton" and ("Contact block" in d)) else "Range - order in")
for d in ("Control station 1-hole empty", "Control station 2-hole empty", "Control station 3-hole empty",
          "E-stop station yellow complete", "Start/stop station complete", "Pendant station 6-button"):
    for b, s in [("Schneider Electric", "Harmony XAP"), ("Eaton", "M22-I")]:
        add(G, "Pilot devices 22 mm", "Control stations", b, s, d, "")
for d in ("Stack light 3-tier red/amber/green 24 V", "Stack light 4-tier with buzzer 24 V", "Stack light 3-tier 230 V",
          "Stack light IO-Link", "Mounting base and pole", "Beacon LED flashing red 24 V", "Beacon LED amber 230 V",
          "Buzzer panel-mount 24 V", "Sounder 100 dB 24 V", "Combined sounder-beacon IP66"):
    for b, s in [("Patlite", "LR6 / LR7 / LME"), ("Werma", "KombiSIGN 71 / BWM"), ("Schneider Electric", "Harmony XVB/XVC")]:
        add(G, "Signal towers & beacons", "Stack lights, beacons, sounders", b, s, d, "")

# =============================================================== 15 TOOLS & CONSUMABLES
G = "Tools & consumables"
for d in ("Ferrule crimper 0.25-6 mm² self-adjusting", "Ferrule crimper 10-35 mm²", "Lug crimper hydraulic 10-120 mm²",
          "Insulated terminal crimper", "Automatic wire stripper 0.2-6 mm²", "Cable stripper round cable 8-13 mm",
          "Cable cutter 50 mm²", "Ratchet cable cutter 240 mm²", "VDE insulated screwdriver set", "VDE terminal screwdriver 3.5 mm",
          "Torque screwdriver 0.4-2 Nm", "DIN rail cutter", "Wiring duct cutter", "Cable tie tensioning tool", "Knockout punch set M16-M32",
          "Step drill set", "Label printer industrial", "Printable marker cards for terminals", "Multimeter CAT IV", "Clamp meter AC/DC",
          "Insulation resistance tester", "Earth loop/RCD tester", "Voltage tester 2-pole", "Phase rotation tester",
          "Lock-out/tag-out kit", "Safety padlock", "Arc-flash rated gloves Class 0", "Cable pulling lubricant"):
    b = "Knipex" if any(k in d.lower() for k in ("crimp", "strip", "cut", "screwdriver", "punch", "drill")) else ("Brady" if any(k in d.lower() for k in ("label", "marker", "lock", "padlock")) else "Generic")
    add(G, "Tools", "Panel build & test tools", b, "Range", d, "",
        priority="Core - hold stock" if d.startswith(("Ferrule crimper 0.25", "VDE terminal", "Cable tie tensioning", "Lock-out")) else "Range - order in")
for d in ("Contact cleaner spray", "Silicone sealant neutral cure", "Cable pulling tape", "Self-tapping screws M4 pack", "DIN rail screws M5 pack",
          "Nylon standoffs pack", "Panel labels 'Danger 415 V'", "Arc flash warning labels", "Circuit schedule card holders", "Spare fuse kit"):
    add(G, "Consumables", "Workshop consumables", "Generic", "Range", d, "", unit="pack",
        priority="Core - hold stock" if "Danger" in d or "screws" in d else "Range - order in")

# =============================================================== 16-25 CONTRACTOR RANGES
# Added Dec 2026: the residential/commercial ranges an electrical contractor buys
# (power points, lighting, building cable, conduit, fans, data/TV, accessories,
# switchboards, solar/EV, safety). Series names from manufacturer ranges sold
# through Australian wholesalers; part numbers left for the supplier to confirm.
BRANDS.update({
    "HPM": ("HPM (Legrand)", "Australia/France", "Electrical wholesalers", "https://www.legrand.com.au", "HPM is Legrand's Australian brand (Excel Life, Linea)."),
    "Legrand": ("Legrand", "France", "Electrical wholesalers", "https://www.legrand.com.au", ""),
    "Trader": ("Trader", "Australia", "Electrical wholesalers - confirm", "", "Budget wiring accessories (Cougar, Puma, Flat Cat)."),
    "NLS": ("NLS (National Light Sources)", "Australia", "Electrical wholesalers - confirm", "", "Wiring accessories and LED lighting."),
    "SAL": ("SAL", "Australia", "Electrical wholesalers", "https://www.sal.net.au", "LED downlights, battens, floodlights."),
    "Brilliant": ("Brilliant Lighting", "Australia", "Electrical wholesalers / lighting distributors", "", ""),
    "Martec": ("Martec", "Australia", "Electrical wholesalers", "", "Lighting, ceiling and exhaust fans."),
    "Mercator": ("Mercator", "Australia", "Electrical wholesalers", "", "Lighting, fans, IKUU smart range."),
    "Hunter Pacific": ("Hunter Pacific", "Australia", "Electrical and lighting wholesalers", "", "Ceiling fans."),
    "IXL": ("IXL", "Australia", "Electrical wholesalers / hardware", "", "Tastic bathroom heaters."),
    "Clevertronics": ("Clevertronics", "Australia", "Electrical wholesalers", "", "Exit and emergency lighting."),
    "Stanilite": ("Stanilite", "Australia", "Electrical wholesalers", "", "Exit and emergency lighting."),
    "Red": ("Red Smoke Alarms", "Australia", "Electrical wholesalers", "", "240 V and lithium smoke alarms."),
    "Brooks": ("Brooks", "Australia", "Electrical wholesalers / fire suppliers", "", "Smoke and heat alarms."),
    "Electra": ("Electra Cables", "Australia", "Electrical wholesalers", "", "Building wire and TPS."),
    "Iplex": ("Iplex", "Australia", "Electrical and plumbing wholesalers", "", "PVC conduit."),
    "Matchmaster": ("Matchmaster", "Australia", "Electrical and antenna wholesalers", "", "TV antennas, amplifiers, connectors."),
    "Kingray": ("Kingray", "Australia", "Electrical and antenna wholesalers", "", "TV amplifiers and splitters."),
    "IMO": ("IMO Precision Controls", "UK", "Solar and electrical wholesalers", "", "DC isolators for PV."),
    "Staubli": ("Stäubli", "Switzerland", "Solar wholesalers", "", "MC4 PV connectors."),
    "Ohme": ("Ohme", "UK", "Electrical wholesalers", "", "EV chargers."),
    "Cabac": ("CABAC", "Australia", "Electrical wholesalers", "", "Lugs, ties, labels, accessories."),

})

def series_lines(group, cat, brand, series, items, core=()):
    for d in items:
        add(group, cat, series, brand, series, d, "", priority="Core - hold stock" if d in core else "Range - order in")

# ---------------------------------------------------------------- 16 POWER POINTS & SWITCHES
G = "Power points & switches"
GPO = ["Single switched socket 10 A", "Double switched socket 10 A", "Double switched socket 10 A with USB A+C",
       "Single switched socket 15 A", "Double switched socket 10 A extra switch", "Single socket 10 A unswitched"]
SW = ["Switch 1-gang 10 A", "Switch 2-gang 10 A", "Switch 3-gang 10 A", "Switch 4-gang 10 A", "Switch 6-gang 10 A",
      "Blank plate", "Architrave switch 1-gang", "Push-button dimmer LED", "Rotary dimmer LED", "Fan speed controller 3-speed"]
for brand, series, core in [
    ("Clipsal", "Iconic", True), ("Clipsal", "2000 Series", True), ("Clipsal", "Classic C2000", False),
    ("Clipsal", "Saturn Zen", False), ("HPM", "Excel Life", True), ("Hager", "Silhouette", False),
    ("Trader", "Cougar", False), ("NLS", "Classic Style", False)]:
    series_lines(G, "Power points", brand, series, GPO,
                 core=GPO[:3] if core else ())
    series_lines(G, "Switches & dimmers", brand, series, SW,
                 core=SW[:3] if core else ())
for d in ("Weatherproof single socket 10 A IP66", "Weatherproof double socket 10 A IP66", "Weatherproof single socket 15 A IP66",
          "Weatherproof socket 20 A 3-pin IP66", "Weatherproof switch 1-gang IP66", "Weatherproof switch 2-gang IP66",
          "Weatherproof enclosure 2-gang IP66", "Weatherproof cover for flush GPO IP53"):
    for b, s in [("Clipsal", "56 Series"), ("HPM", "Weatherproof"), ("Hager", "Weatherproof")]:
        add(G, "Weatherproof", "Weatherproof outlets & switches", b, s, d, "",
            priority="Core - hold stock" if b == "Clipsal" and "double socket 10 A" in d else "Range - order in")
for d in ("Surface socket single 10 A", "Surface socket double 10 A", "Bench-top power unit 2 x 10 A + USB",
          "Pop-up power outlet 2 x 10 A", "DIN-rail socket outlet 10 A", "Caravan inlet 15 A IP44", "Cooker switch 45 A with socket",
          "Mounting block surface 1-gang", "Wall plate cover plate 1-gang"):
    add(G, "Power points", "Surface, bench & specialty", "Clipsal", "Range", d, "")
    add(G, "Power points", "Surface, bench & specialty", "HPM", "Range", d, "")

# ---------------------------------------------------------------- 17 LIGHTING
G = "Lighting"
for b, s in [("SAL", "Range"), ("Clipsal", "Range"), ("Brilliant", "Range"), ("Martec", "Range"), ("NLS", "Range")]:
    for d in ("LED downlight 9 W tri-colour 90 mm cut-out", "LED downlight 13 W tri-colour 90 mm cut-out",
              "LED downlight 10 W dimmable 70 mm cut-out", "LED gimbal downlight 10 W tri-colour", "LED downlight IP44 bathroom 9 W"):
        add(G, "Downlights", "LED downlights", b, s, d, "",
            priority="Core - hold stock" if b == "SAL" and "9 W tri-colour" in d else "Range - order in")
for b in ("SAL", "NLS", "Brilliant"):
    for d in ("LED batten 2 ft 20 W", "LED batten 4 ft 40 W tri-colour", "LED batten 4 ft with sensor",
              "Weatherproof LED batten 4 ft IP65", "LED highbay 100 W UFO", "LED highbay 150 W UFO", "LED highbay 200 W UFO"):
        add(G, "Battens & highbays", "Linear and high-bay", b, "Range", d, "",
            priority="Core - hold stock" if b == "SAL" and d == "LED batten 4 ft 40 W tri-colour" else "Range - order in")
for b in ("SAL", "Brilliant", "Mercator"):
    for d in ("LED floodlight 10 W", "LED floodlight 20 W", "LED floodlight 30 W with sensor", "LED floodlight 50 W",
              "LED floodlight 100 W", "Twin spotlight with sensor", "Outdoor wall light up/down IP65", "LED bulkhead IP65"):
        add(G, "Floodlights & outdoor", "Floodlights and outdoor", b, "Range", d, "")
for b in ("Clevertronics", "Stanilite", "Legrand"):
    for d in ("LED exit sign maintained wall/ceiling", "LED exit sign running man single-sided", "Emergency spitfire LED",
              "Emergency LED downlight", "Emergency LED batten 4 ft", "Exit sign test switch / key"):
        add(G, "Exit & emergency", "Exit and emergency lighting", b, "Range", d, "")
for b in ("Martec", "Brilliant", "Mercator"):
    for d in ("LED oyster 24 W tri-colour", "LED oyster 30 W tri-colour", "LED panel 600 x 600 36 W", "Pendant suspension cord set",
              "Batten holder 1-way"):
        add(G, "Ceiling & wall lights", "Interior fittings", b, "Range", d, "")
for d in ("PE cell twist-lock", "PE cell wall-mount", "Motion sensor 360° ceiling", "Motion sensor wall 180°",
          "Microwave sensor ceiling", "Daylight sensor DIN-rail"):
    for b in ("Clipsal", "HPM"):
        add(G, "Sensors & PE cells", "Sensors", b, "Range", d, "")
for d in ("LED strip 12 V 5 m warm white", "LED strip 24 V 5 m cool white", "LED strip aluminium profile 2 m",
          "LED driver 12 V 60 W", "LED driver 24 V 100 W", "LED driver dimmable 24 V 60 W"):
    add(G, "Strip lights & drivers", "LED strip", "Brilliant", "Range", d, "")
    add(G, "Strip lights & drivers", "LED strip", "Mean Well", "LPV / HLG", d, "") if "driver" in d else None
for d in ("LED globe B22 9 W", "LED globe E27 9 W", "LED GU10 5 W", "LED MR16 12 V 5 W", "LED candle E14 4 W",
          "Electronic transformer 12 V 60 W"):
    add(G, "Lamps & globes", "Globes", "NLS", "Range", d, "", unit="each",
        priority="Core - hold stock" if d.startswith(("LED globe B22", "LED GU10")) else "Range - order in")

# ---------------------------------------------------------------- 18 BUILDING CABLE
G = "Building cable"
for size, core in [("1.0", False), ("1.5", True), ("2.5", True), ("4", True), ("6", True), ("10", False), ("16", False)]:
    for b in ("Olex", "Prysmian", "Electra"):
        add(G, "TPS & building wire", "TPS flat twin & earth", b, "TPS", f"TPS twin & earth {size} mm² 100 m",
            f"{size} mm²", unit="100 m roll", priority="Core - hold stock" if core and b == "Olex" else "Range - order in")
for size in ("2.5", "4", "6", "10", "16", "25"):
    for colour in ("red", "black", "green/yellow"):
        add(G, "TPS & building wire", "Single-core building wire", "Olex", "V-90 building wire",
            f"Building wire {size} mm² {colour} 100 m", f"{size} mm² {colour}", unit="100 m roll",
            priority="Core - hold stock" if size in ("2.5", "6") else "Range - order in")
for size in ("6", "10", "16"):
    for colour in ("red", "black"):
        add(G, "TPS & building wire", "Single double insulated (SDI)", "Prysmian", "SDI",
            f"Single double insulated {size} mm² {colour} 100 m", f"{size} mm² {colour}", unit="100 m roll")
for d in ("Orange circular 2.5 mm² 3-core + E 100 m", "Orange circular 2.5 mm² 4-core + E 100 m", "Orange circular 4 mm² 3-core + E 100 m",
          "Orange circular 6 mm² 4-core + E 100 m", "Flex 0.75 mm² 3-core white 100 m", "Flex 1.0 mm² 3-core white 100 m"):
    add(G, "TPS & building wire", "Circular and flex", "Olex", "Range", d, "", unit="100 m roll")
for d in ("Cat6 UTP solid 305 m box", "Cat6A U/FTP 305 m box", "RG6 quad shield coax 305 m", "Security cable 4-core 300 m",
          "Security cable 6-core shielded 300 m", "Speaker cable 2 x 1.5 mm² 100 m", "Telephone cable 2-pair 100 m"):
    add(G, "Data, coax & security cable", "Low-voltage cable", "Prysmian", "Range", d, "", unit="each",
        priority="Core - hold stock" if d.startswith(("Cat6 UTP", "RG6")) else "Range - order in")
for d in ("Cast resin joint kit 4-core 2.5-6 mm²", "Cast resin joint kit 4-core 10-25 mm²", "Heat-shrink kit assorted",
          "Heat-shrink tube 12 mm black 1.2 m", "Cable lug copper 6 mm² M6 (pack 100)", "Cable lug copper 16 mm² M8 (pack 50)",
          "Lever connector 3-way (pack 50)", "Screw connector strip 12-way 10 A"):
    add(G, "Joints, lugs & connectors", "Joints and terminations", "Cabac" if "lug" in d.lower() or "Heat" in d else ("WAGO" if "Lever" in d else "Generic"),
        "Range", d, "", unit="each")

# ---------------------------------------------------------------- 19 CONDUIT & FITTINGS
G = "Conduit & fittings"
for size in (20, 25, 32, 40, 50):
    add(G, "Rigid & corrugated conduit", "Rigid PVC conduit", "Clipsal", "Rigid conduit", f"Rigid conduit {size} mm medium duty grey 4 m",
        f"{size} mm", unit="each", priority="Core - hold stock" if size in (20, 25) else "Range - order in")
    add(G, "Rigid & corrugated conduit", "Rigid PVC conduit", "Iplex", "Rigid conduit", f"Rigid conduit {size} mm heavy duty orange 4 m",
        f"{size} mm", unit="each")
for size in (20, 25, 32):
    for colour, length in (("grey", "25 m"), ("orange heavy duty", "25 m"), ("white communications", "50 m")):
        add(G, "Rigid & corrugated conduit", "Corrugated conduit", "Clipsal", "Corrugated conduit",
            f"Corrugated conduit {size} mm {colour} {length}", f"{size} mm", unit="each",
            priority="Core - hold stock" if size == 20 and colour == "grey" else "Range - order in")
FIT = ["Solid elbow", "Inspection elbow", "Coupling", "Plain-to-screw adaptor", "Inspection tee", "Junction box 1-way",
       "Junction box 2-way", "Junction box 3-way", "Junction box 4-way", "Sweep bend", "Saddle (pack 100)", "Lock ring", "End plug",
       "Plain reducer to next size"]
for size in (20, 25, 32):
    for d in FIT:
        add(G, "Conduit fittings", "Fittings", "Clipsal", "PVC fittings", f"{d} {size} mm", f"{size} mm",
            unit="pack" if "pack" in d else "each",
            priority="Core - hold stock" if size == 20 and d in ("Solid elbow", "Coupling", "Saddle (pack 100)", "Junction box 2-way") else "Range - order in")
for d in ("PVC conduit solvent cement 250 ml", "PVC conduit solvent cement 500 ml", "Draw wire 30 m", "Conduit bending spring 20 mm",
          "Conduit bending spring 25 mm", "Cable duct 25 x 16 mm white 4 m", "Cable duct 40 x 25 mm white 4 m", "Skirting duct 50 mm 3 m"):
    add(G, "Conduit fittings", "Glue, tools and surface duct", "Clipsal", "Range", d, "")

# ---------------------------------------------------------------- 20 FANS, VENTILATION & A/C
G = "Fans, ventilation & A/C"
for b in ("Mercator", "Hunter Pacific", "Brilliant", "Martec"):
    for d in ("DC ceiling fan 52 in white with remote", "DC ceiling fan 52 in with LED light", "AC ceiling fan 48 in 4-blade white",
              "AC ceiling fan 56 in timber blades", "Outdoor-rated ceiling fan 52 in IP44"):
        add(G, "Ceiling fans", "Ceiling fans", b, "Range", d, "")
for b in ("Martec", "Mercator", "Clipsal"):
    for d in ("Exhaust fan ceiling 250 mm", "Exhaust fan ceiling 250 mm with LED light", "Exhaust fan wall/window 150 mm",
              "Inline duct fan 150 mm", "Exhaust fan ducted 3-speed high flow"):
        add(G, "Exhaust fans & heaters", "Exhaust fans", b, "Range", d, "")
for d in ("3-in-1 bathroom heater, fan and light", "2-lamp heat light", "4-lamp heat light", "Heat lamp globe 275 W",
          "Flexible ducting 150 mm 6 m", "Roof/eave vent kit 150 mm", "Fan speed controller 3-speed", "Ceiling fan drop rod 900 mm"):
    add(G, "Exhaust fans & heaters", "Heaters and accessories", "IXL" if "heat" in d.lower() else "Martec", "Range", d, "")
for d in ("Pair coil 1/4 + 3/8 in 20 m", "Pair coil 1/4 + 1/2 in 20 m", "Duct and capping 75 mm 2 m", "Duct and capping 90 mm 2 m",
          "Duct elbow/bend set 75 mm", "Wall bracket for outdoor unit 450 mm", "Condensate drain hose 16 mm 20 m",
          "Interconnect cable 4-core 1.5 mm² 30 m", "A/C isolator 20 A 2-pole IP66", "A/C isolator 35 A 2-pole IP66"):
    add(G, "Air conditioning install", "Split system install", "Generic" if "isolator" not in d else "Clipsal", "Range", d, "")

# ---------------------------------------------------------------- 21 TV, DATA & PHONE
G = "TV, data & phone"
for b, s in [("Clipsal", "Iconic / 2000"), ("HPM", "Excel Life")]:
    for d in ("Cat6 RJ45 jack", "Wall plate 1-port data", "Wall plate 2-port data", "Wall plate 4-port data",
              "TV coax outlet F-type", "TV coax outlet PAL", "TV + data combo plate", "HDMI wall plate", "Phone RJ12 outlet"):
        add(G, "Data & TV outlets", "Outlets and jacks", b, s, d, "",
            priority="Core - hold stock" if d in ("Cat6 RJ45 jack", "Wall plate 2-port data") and b == "Clipsal" else "Range - order in")
for length in ("0.5", "1", "2", "3", "5", "10"):
    add(G, "Patch leads & connectors", "Cat6 patch leads", "Generic", "Range", f"Cat6 patch lead {length} m", f"{length} m")
for d in ("F-connector RG6 compression (pack 50)", "F-connector compression tool", "RJ45 plug Cat6 (pack 100)", "RJ45 crimp tool",
          "Patch panel 24-port Cat6", "Data cabinet wall 6RU", "Data cabinet wall 12RU", "Cable manager 1RU"):
    add(G, "Patch leads & connectors", "Connectors, panels and cabinets", "Generic", "Range", d, "")
for b in ("Matchmaster", "Kingray"):
    for d in ("UHF phased-array antenna", "Combo VHF/UHF antenna", "Masthead amplifier with power supply", "Distribution amplifier 4-output",
              "Splitter 2-way", "Splitter 3-way", "Splitter 4-way", "Wall plate amplifier", "Antenna installation kit"):
        add(G, "Antennas & amplifiers", "TV reception", b, "Range", d, "")

# ---------------------------------------------------------------- 22 ELECTRICAL ACCESSORIES
G = "Electrical accessories"
for b, s in [("Clipsal", "755 Series"), ("Red", "R240 / R10"), ("Brooks", "Range")]:
    for d in ("Smoke alarm 240 V photoelectric with 9 V backup", "Smoke alarm 240 V photoelectric 10-year lithium backup",
              "Smoke alarm 10-year lithium sealed (non-mains)", "Heat alarm 240 V", "Wireless interconnect module",
              "Smoke alarm mounting base / plug-in lead"):
        add(G, "Smoke alarms", "Smoke and heat alarms", b, s, d, "",
            priority="Core - hold stock" if b == "Clipsal" and "lithium backup" in d else "Range - order in")
for d in ("Mounting block 1-gang", "Plaster bracket (pack 10)", "Batten holder 1-way", "Ceiling rose 3-terminal",
          "Junction box 4-terminal 20 A", "Junction box 6-terminal 32 A", "Active link 7-way", "Neutral link 12-way",
          "Insulated busbar pin-type 12-pole", "Insulating shroud set", "Plug top 10 A", "Plug top 15 A", "Extension socket 10 A",
          "Extension lead 10 A 10 m", "Extension lead 15 A 15 m", "Power board 6-outlet with overload"):
    add(G, "Wiring accessories", "Wiring accessories", "Clipsal", "Range", d, "",
        priority="Core - hold stock" if d in ("Mounting block 1-gang", "Plaster bracket (pack 10)", "Junction box 4-terminal 20 A") else "Range - order in")
for d in ("PVC insulation tape 18 mm black (pack 10)", "PVC insulation tape assorted colours (pack 10)", "Duct tape 48 mm",
          "Cable ties 200 mm black (pack 100)", "Cable ties 300 mm black (pack 100)", "Cable clip 1.5-2.5 mm TPS (pack 100)",
          "Wall plugs 6 mm (pack 100)", "Electrical warning tape 'Electric cable below' 100 m", "Test tags (roll 500)",
          "Silicone neutral cure clear", "Crayon / lumber marker", "Batteries 9 V (pack 4)"):
    add(G, "Tapes, ties & sundries", "Sundries", "Cabac" if "tie" in d.lower() or "tag" in d.lower() else "Generic", "Range", d, "",
        unit="pack" if "pack" in d or "roll" in d else "each",
        priority="Core - hold stock" if "tape 18 mm" in d or "200 mm" in d else "Range - order in")

# ---------------------------------------------------------------- 23 SWITCHBOARDS & METER BOXES
G = "Switchboards & meter boxes"
for b in ("Clipsal", "Hager", "NHP"):
    for d in ("Switchboard surface 12-pole", "Switchboard surface 24-pole", "Switchboard surface 36-pole", "Switchboard flush 24-pole",
              "Switchboard flush 36-pole", "Switchboard flush 48-pole", "Weatherproof enclosure 4-pole IP65", "Weatherproof enclosure 8-pole IP65",
              "Weatherproof enclosure 12-pole IP65", "Weatherproof enclosure 18-pole IP65"):
        add(G, "Distribution boards", "Residential and light commercial", b, "Range", d, "",
            priority="Core - hold stock" if b == "Clipsal" and d in ("Switchboard surface 24-pole", "Weatherproof enclosure 8-pole IP65") else "Range - order in")
for d in ("Meter box single domestic", "Meter box double domestic", "Meter box with switchboard cut-out", "Meter panel and enclosure 2-door",
          "Mains connection box", "Main switch 63 A 2-pole", "Main switch 100 A 2-pole", "Main switch 100 A 3-pole",
          "Service fuse 100 A 500 V", "Earth stake copper-clad 1.2 m", "Earth clamp for stake", "Earth bar 10-way"):
    add(G, "Meter boxes & mains", "Metering and mains", "Clipsal" if "Earth" not in d else "Generic", "Range", d, "")

# ---------------------------------------------------------------- 24 SOLAR & EV
G = "Solar & EV"
for b in ("IMO", "Clipsal", "NHP"):
    for d in ("DC isolator 2-pole 1000 V 32 A rooftop IP66", "DC isolator 4-pole 1000 V 32 A rooftop IP66",
              "DC isolator 2-pole 600 V 25 A IP66", "PV array isolation box with DC MCB", "AC isolator 40 A 2-pole inverter IP66"):
        add(G, "PV isolation & protection", "DC isolators", b, "Range", d, "")
for d in ("MC4 connector pair 4-6 mm²", "MC4 Y-branch pair", "MC4 crimp tool", "MC4 spanner set",
          "Solar cable 4 mm² red 100 m", "Solar cable 4 mm² black 100 m", "Solar cable 6 mm² red 100 m", "Solar cable 6 mm² black 100 m",
          "DC MCB 2-pole 1000 V 16 A", "PV fuse 15 A 1000 V gPV", "Solar labels kit (AS/NZS 5033)"):
    b = "Staubli" if "MC4" in d else ("Prysmian" if "cable" in d else ("Bussmann" if "fuse" in d else "Generic"))
    add(G, "Solar accessories", "Connectors, cable, labels", b, "Range", d, "", unit="100 m roll" if "100 m" in d else "each")
for b, s in [("Schneider Electric", "EVlink"), ("Ohme", "Home Pro / ePod")]:
    for d in ("EV charger 7 kW single-phase tethered", "EV charger 7 kW single-phase socket", "EV charger 22 kW three-phase socket",
              "EV charger pedestal mount", "Type 2 charging cable 5 m"):
        add(G, "EV charging", "EV chargers", b, s, d, "")

# ---------------------------------------------------------------- 25 SAFETY EQUIPMENT
G = "Safety equipment"
for d in ("Insulated gloves Class 00 (500 V)", "Insulated gloves Class 0 (1000 V)", "Leather glove protectors", "Arc flash kit 8 cal",
          "Arc flash face shield", "Safety glasses clear", "Safety glasses tinted", "Earmuffs Class 5", "First aid kit vehicle",
          "Knee pads", "Insulated mat 1 m x 1 m", "Lockout kit electrical", "Lockout tags (pack 25)", "Telescopic hot stick",
          "Rescue hook insulated", "Hi-vis vest", "Hard hat with chin strap"):
    add(G, "PPE & lockout", "PPE and isolation", "Brady" if "ock" in d else "Generic", "Range", d, "",
        priority="Core - hold stock" if d in ("Safety glasses clear", "Lockout tags (pack 25)") else "Range - order in")

# extra tools & fixings for contractors (existing group)
G = "Tools & consumables"
for d in ("Self-drilling screws 10g x 16 mm (bucket 1000)", "Timber screws 8g x 30 mm (pack 500)", "Plasterboard anchors (pack 100)",
          "Masonry anchors 6 mm (pack 50)", "Saddle screws (pack 1000)", "Drill bit set HSS 13-piece", "Masonry drill bit 6 mm",
          "Hole saw 68 mm (GPO)", "Hole saw 90 mm (downlight)", "Hole saw kit electricians", "Tool bag electricians", "Head torch LED",
          "Stud finder", "Fish tape / cable rods kit", "Pole fuse remover"):
    add(G, "Fixings & hand tools", "Fixings and hand tools", "Generic", "Range", d, "",
        unit="pack" if any(k in d for k in ("pack", "bucket")) else "each",
        priority="Core - hold stock" if "Hole saw 90" in d or "Saddle screws" in d else "Range - order in")

# ================================================================ write workbook
wb = Workbook()
ARIAL = "Arial"
HDR_FILL = PatternFill("solid", fgColor="0E2238")
HDR_FONT = Font(name=ARIAL, bold=True, color="FFFFFF", size=10)
BODY = Font(name=ARIAL, size=10)
BLUE = Font(name=ARIAL, size=10, color="0000FF")
INPUT_FILL = PatternFill("solid", fgColor="FFF5B8")
VER_FILL = PatternFill("solid", fgColor="DDF2E3")
PAT_FILL = PatternFill("solid", fgColor="FFF1D6")
TBC_FILL = PatternFill("solid", fgColor="F1F1F1")
thin = Side(style="thin", color="D5D9DE")
BORDER = Border(bottom=thin)

# ---- Read me
ws = wb.active
ws.title = "Read me"
readme = [
    ("Narvolt Electrical - Master sourcing list", None),
    ("Prepared December 2026. Built from manufacturer range structures and Australian distribution research. Not a price list.", None),
    ("", None),
    ("How to use", "bold"),
    ("1. 'Master list' has one row per orderable item (or size/rating). Filter by Group, Category, Brand or Priority.", None),
    ("2. Yellow cells are yours to fill in: buy price, supplier quoted, lead time, image file. Everything else is reference.", None),
    ("3. Sell price and inc-GST columns calculate automatically from buy price and the markup / GST settings below.", None),
    ("4. Before listing any item on the website, confirm the part number and specs with the supplier (see Part no. status).", None),
    ("", None),
    ("Settings (edit the yellow cells)", "bold"),
    ("Default markup on buy price", "markup"),
    ("GST rate", "gst"),
    ("", None),
    ("Part no. status - what it means", "bold"),
    ("Verified: part number seen on a manufacturer or Australian distributor page; link in 'Source URL'.", None),
    ("Pattern - verify: built from the manufacturer's published ordering-code pattern. Likely right, but confirm before quoting or listing.", None),
    ("Supplier to confirm: shown as [PART NO.]. Ask the supplier for the exact code for that rating.", None),
    ("", None),
    ("Priority - what it means", "bold"),
    ("Core - hold stock: fast movers suggested for opening stock (common ratings, consumables).", None),
    ("Range - order in: list on the website, order from supplier on demand.", None),
    ("Special order: large, engineered or project items - quote on request.", None),
    ("", None),
    ("Images", "bold"),
    ("Use only images you have permission for: manufacturer media portals or distributor asset packs (ask your account manager).", None),
    ("Do not copy photos from other retailers' websites. Suggested file name is in the 'Image file' column.", None),
    ("", None),
    ("Placeholders kept as-is: [PART NO.], [PRICE], [DAYS]. No prices or lead times have been invented.", None),
]
for i, (txt, kind) in enumerate(readme, start=1):
    c = ws.cell(row=i, column=1, value=txt)
    c.font = Font(name=ARIAL, size=10)
    if i == 1:
        c.font = Font(name=ARIAL, size=16, bold=True, color="0E2238")
    elif kind == "bold":
        c.font = Font(name=ARIAL, size=11, bold=True, color="0E2238")
    elif kind == "markup":
        ws.cell(row=i, column=2, value=0.35).number_format = "0%"
        ws.cell(row=i, column=2).fill = INPUT_FILL
        ws.cell(row=i, column=2).font = BLUE
        ws.cell(row=i, column=2).comment = Comment("Placeholder default - set your own target margin.", "Narvolt")
        MARKUP_REF = f"'Read me'!$B${i}"
    elif kind == "gst":
        ws.cell(row=i, column=2, value=0.10).number_format = "0%"
        ws.cell(row=i, column=2).fill = INPUT_FILL
        ws.cell(row=i, column=2).font = BLUE
        ws.cell(row=i, column=2).comment = Comment("Australian GST 10%.", "Narvolt")
        GST_REF = f"'Read me'!$B${i}"
ws.column_dimensions["A"].width = 120
ws.column_dimensions["B"].width = 12

# ---- Master list
ml = wb.create_sheet("Master list")
headers = ["Line ID", "Group", "Category", "Subcategory", "Brand", "Series / range", "Item description", "Key rating / variant",
           "Manufacturer part no.", "Part no. status", "Source URL", "Unit", "Pack qty", "Australian supply channel",
           "Alternative / equivalent", "Priority", "Supplier quoted", "Lead time (days)", "Buy price ex GST ($)",
           "Markup %", "Sell price ex GST ($)", "Sell price inc GST ($)", "Image status", "Image file", "Notes"]
widths = [9, 22, 28, 30, 20, 28, 52, 20, 24, 17, 40, 10, 8, 50, 24, 18, 18, 10, 12, 9, 12, 12, 16, 36, 50]
for j, h in enumerate(headers, start=1):
    c = ml.cell(row=1, column=j, value=h)
    c.font = HDR_FONT
    c.fill = HDR_FILL
    c.alignment = Alignment(wrap_text=True, vertical="center")
    ml.column_dimensions[get_column_letter(j)].width = widths[j - 1]
ml.row_dimensions[1].height = 32

import re
for i, r in enumerate(rows, start=2):
    b = BRANDS[r["brand"]]
    img = re.sub(r"[^a-z0-9]+", "-", (r["brand"] + " " + (r["part"] if r["part"] != TBC_PN else r["series"] + " " + r["variant"])).lower()).strip("-")[:60] + ".jpg"
    vals = [f"NV-{i-1:05d}", r["group"], r["cat"], r["sub"], b[0], r["series"], r["desc"], r["variant"], r["part"], r["status"],
            r["src"] or "", r["unit"], r["pack"], b[2], r["alt"], r["priority"], "", "[DAYS]", None, None, None, None,
            "Needed", f"NV-{i-1:05d}-" + img, r["notes"]]
    for j, v in enumerate(vals, start=1):
        c = ml.cell(row=i, column=j, value=v)
        c.font = BODY
        c.border = BORDER
    ml.cell(row=i, column=20, value=f"={MARKUP_REF}").number_format = "0%"
    ml.cell(row=i, column=21, value=f'=IF(S{i}="","",ROUND(S{i}*(1+T{i}),2))').number_format = "$#,##0.00"
    ml.cell(row=i, column=22, value=f'=IF(U{i}="","",ROUND(U{i}*(1+{GST_REF}),2))').number_format = "$#,##0.00"
    ml.cell(row=i, column=19).number_format = "$#,##0.00"
    for col in (17, 18, 19, 23, 24):
        ml.cell(row=i, column=col).fill = INPUT_FILL
        ml.cell(row=i, column=col).font = BLUE
    st = ml.cell(row=i, column=10)
    st.fill = VER_FILL if r["status"] == VER else (PAT_FILL if r["status"] == PAT else TBC_FILL)
    if r["src"]:
        ml.cell(row=i, column=11).hyperlink = r["src"]
        ml.cell(row=i, column=11).font = Font(name=ARIAL, size=10, color="1F5FBF", underline="single")
last = len(rows) + 1
ml.freeze_panes = "H2"
ml.auto_filter.ref = f"A1:{get_column_letter(len(headers))}{last}"
dv = DataValidation(type="list", formula1='"' + ",".join(PRIORITY) + '"', allow_blank=True)
ml.add_data_validation(dv); dv.add(f"P2:P{last}")
dv2 = DataValidation(type="list", formula1='"Needed,Requested from supplier,Received,Uploaded to site"', allow_blank=True)
ml.add_data_validation(dv2); dv2.add(f"W2:W{last}")
dv3 = DataValidation(type="list", formula1=f'"{VER},{PAT},{TBC}"', allow_blank=True)
ml.add_data_validation(dv3); dv3.add(f"J2:J{last}")

# ---- Category summary
cs = wb.create_sheet("Category summary")
cs_headers = ["Group", "Category", "Line items", "Core - hold stock", "Range - order in", "Special order", "Verified part nos",
              "Lines with buy price entered"]
for j, h in enumerate(cs_headers, start=1):
    c = cs.cell(row=1, column=j, value=h); c.font = HDR_FONT; c.fill = HDR_FILL; c.alignment = Alignment(wrap_text=True)
cats = []
for r in rows:
    k = (r["group"], r["cat"])
    if k not in cats:
        cats.append(k)
M = "'Master list'"
for i, (g, c_) in enumerate(cats, start=2):
    cs.cell(row=i, column=1, value=g).font = BODY
    cs.cell(row=i, column=2, value=c_).font = BODY
    cs.cell(row=i, column=3, value=f'=COUNTIFS({M}!$B:$B,$A{i},{M}!$C:$C,$B{i})')
    cs.cell(row=i, column=4, value=f'=COUNTIFS({M}!$B:$B,$A{i},{M}!$C:$C,$B{i},{M}!$P:$P,"Core - hold stock")')
    cs.cell(row=i, column=5, value=f'=COUNTIFS({M}!$B:$B,$A{i},{M}!$C:$C,$B{i},{M}!$P:$P,"Range - order in")')
    cs.cell(row=i, column=6, value=f'=COUNTIFS({M}!$B:$B,$A{i},{M}!$C:$C,$B{i},{M}!$P:$P,"Special order")')
    cs.cell(row=i, column=7, value=f'=COUNTIFS({M}!$B:$B,$A{i},{M}!$C:$C,$B{i},{M}!$J:$J,"Verified")')
    cs.cell(row=i, column=8, value=f'=COUNTIFS({M}!$B:$B,$A{i},{M}!$C:$C,$B{i},{M}!$S:$S,">0")')
    for j in range(3, 9):
        cs.cell(row=i, column=j).font = BODY
tot = len(cats) + 2
cs.cell(row=tot, column=1, value="Total").font = Font(name=ARIAL, bold=True)
for j in range(3, 9):
    L = get_column_letter(j)
    cs.cell(row=tot, column=j, value=f"=SUM({L}2:{L}{tot-1})").font = Font(name=ARIAL, bold=True)
for j, w in enumerate([26, 36, 11, 14, 14, 12, 14, 22], start=1):
    cs.column_dimensions[get_column_letter(j)].width = w
cs.freeze_panes = "A2"

# ---- Brands & suppliers
bs = wb.create_sheet("Brands & suppliers")
b_headers = ["Brand", "Origin", "Line items", "Australian supply channel", "Source URL", "Channel notes", "Account status", "Rep / contact", "Terms"]
for j, h in enumerate(b_headers, start=1):
    c = bs.cell(row=1, column=j, value=h); c.font = HDR_FONT; c.fill = HDR_FILL
used = []
for r in rows:
    if r["brand"] not in used:
        used.append(r["brand"])
for i, key in enumerate(sorted(used, key=lambda k: BRANDS[k][0].lower()), start=2):
    name, origin, chan, src, note = BRANDS[key]
    vals = [name, origin, f"=COUNTIF({M}!$E:$E,A{i})", chan, src, note, "Not contacted", "", ""]
    for j, v in enumerate(vals, start=1):
        c = bs.cell(row=i, column=j, value=v); c.font = BODY
    if src:
        bs.cell(row=i, column=5).hyperlink = src
        bs.cell(row=i, column=5).font = Font(name=ARIAL, size=10, color="1F5FBF", underline="single")
    for col in (7, 8, 9):
        bs.cell(row=i, column=col).fill = INPUT_FILL
        bs.cell(row=i, column=col).font = BLUE
dvb = DataValidation(type="list", formula1='"Not contacted,Enquiry sent,Account applied,Account open,Not pursuing"', allow_blank=True)
bs.add_data_validation(dvb); dvb.add(f"G2:G{len(used)+1}")
for j, w in enumerate([30, 18, 10, 60, 50, 60, 16, 22, 16], start=1):
    bs.column_dimensions[get_column_letter(j)].width = w
bs.freeze_panes = "B2"

# ---- Wholesalers & distributors
wd = wb.create_sheet("Wholesalers")
w_headers = ["Business", "Type", "What they cover", "Source URL", "Notes", "Account status", "Contact"]
for j, h in enumerate(w_headers, start=1):
    c = wd.cell(row=1, column=j, value=h); c.font = HDR_FONT; c.fill = HDR_FILL
wholesalers = [
    ("Rexel Australia", "Electrical wholesaler (national)", "Broad electrical range incl. Schneider, Clipsal, ABB, Hager", "https://www.rexelha.com.au/about/", "Rexel Holdings Australia Pty Ltd."),
    ("MMEM (MM Electrical Merchandising)", "Electrical wholesaler group", "Trading names incl. AWM, D&W, Haymans, TLE; 125,000+ catalogue lines", "https://gateway.icn.org.au/supplier/view/104642/5e1e29f13f891?npp=50&page=1", "Part of Metal Manufactures Ltd."),
    ("Middy's", "Independent electrical wholesaler", "Contractor electrical, data and security", "https://www.masterelectricians.com.au/2025/12/09/middys-info-nights-2025/", "Describes itself as Australia's largest independent electrical wholesaler."),
    ("Lawrence & Hanson", "Electrical wholesaler (national)", "Broad electrical range", "https://www.lh.com.au/?p=24", ""),
    ("IPD Group", "Distributor", "ABB (channel partner, LV motors & HVAC drives master distributor), Emerson, Red Lion, DEHN, Novaris listings", "https://www.ipd.com.au/insights/ipd-and-abb-announce-strategic-partnership", "ASX-listed (IPG)."),
    ("NHP Electrical Engineering Products", "Distributor / manufacturer", "Rockwell Allen-Bradley (exclusive), Terasaki, Socomec, Sprecher+Schuh, Fibox, NHP brand", "https://nhp.com.au/About-Us", ""),
    ("RS Components Australia", "Catalogue distributor", "Large range: Phoenix, Weidmüller, WAGO, Omron, Siemens, Eaton, Lovato, Rittal, Mean Well, ifm", RS, "Good for low-volume and fill-in buying; prices ex GST."),
    ("element14 Australia", "Catalogue distributor", "Fuses, components, some automation", "https://au.element14.com/c/circuit-protection/fuses-fuse-accessories/fuses/industrial-electrical-power-fuses", ""),
    ("ADM Instrument Engineering", "Brand distributor", "Mean Well power supplies", "https://www.meanwellaustralia.com.au/", "Claims sole authorised Mean Well distributor."),
    ("MacLean Electrical (DNOW)", "Distributor", "Phoenix Contact authorised distributor partner", "https://dnow.com/maclean/electrical/mfg/phoenix-contact", ""),
    ("APS Industrial", "Distributor", "Weidmüller (2019 national distribution partner)", "https://apsindustrial.com.au/wp-content/uploads/2019/07/APS-and-Weidm%C3%BCller-National-Distribution-Partners.pdf", "Status is from 2019 - confirm."),
    ("Pacific Automation", "Distributor (WA)", "Weidmüller (WA), Danfoss drives, automation", "https://pacificautomation.com.au/brands/weidmuller", ""),
    ("Swe-Check", "Distributor", "Eaton Bussmann fuses (authorised)", "https://www.swe-check.com.au/pages/bussmann_fuses.php", ""),
    ("Factory Controls", "Distributor (Geelong VIC)", "Omron automation", "https://www.factorycontrols.com.au/partners/omron", ""),
    ("ifm efector Pty Ltd", "Manufacturer direct", "ifm sensors, IO-Link, safety", "https://www.ifm.com/locations/australia/mulgrave/ifm-efector-pty-ltd-745-springvale-road-en", "Online ordering; AU stock."),
    ("Danfoss Australia store", "Manufacturer direct", "Danfoss VLT drives", "https://store.danfoss.com/au/en/p/132X4446", ""),
    ("Sparky Direct", "Online electrical wholesaler", "Hager, WAGO, general electrical", "https://www.sparkydirect.com.au/brand/hager-electrical/", "Retail-style; useful for price benchmarking."),
]
for i, row in enumerate(wholesalers, start=2):
    for j, v in enumerate(list(row) + ["Not contacted", ""], start=1):
        c = wd.cell(row=i, column=j, value=v); c.font = BODY
    wd.cell(row=i, column=4).hyperlink = row[3]
    wd.cell(row=i, column=4).font = Font(name=ARIAL, size=10, color="1F5FBF", underline="single")
    for col in (6, 7):
        wd.cell(row=i, column=col).fill = INPUT_FILL; wd.cell(row=i, column=col).font = BLUE
dvw = DataValidation(type="list", formula1='"Not contacted,Enquiry sent,Account applied,Account open,Not pursuing"', allow_blank=True)
wd.add_data_validation(dvw); dvw.add(f"F2:F{len(wholesalers)+1}")
for j, w in enumerate([34, 28, 70, 50, 50, 16, 24], start=1):
    wd.column_dimensions[get_column_letter(j)].width = w
wd.freeze_panes = "B2"

wb.move_sheet("Master list", offset=-0)
wb.save(OUT)
print("rows:", len(rows), "categories:", len(cats), "brands:", len(used))
from collections import Counter
print(Counter(r["status"] for r in rows))
print(Counter(r["priority"] for r in rows))
print(Counter(r["group"] for r in rows))
