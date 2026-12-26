#!/usr/bin/env python3
"""Rebuild apps/web/lib/listed-companies.json from the GLEIF golden copy (CC0 1.0).

  curl -L -o lei.zip <csv url from https://goldencopy.gleif.org/api/v2/golden-copies/publishes/lei2/latest>
  unzip -p lei.zip | python3 scripts/build-listed-companies.py YYYY-MM-DD

A company is included when its register entry is active and its Corporate Identification Number
starts with "L", the Ministry of Corporate Affairs' mark for a listed company. The register does not
say which exchange, so neither do we. No NSE or BSE list is used: their terms bar republication.
"""
import csv, json, pathlib, re, sys

CIN = re.compile(r"^L\d{5}[A-Z]{2}(\d{4})[A-Z]{3}\d{6}$")
# Listed banks and insurers created by statute have no CIN.
STATUTORY = {
    "STATE BANK OF INDIA", "BANK OF BARODA", "CANARA BANK", "PUNJAB NATIONAL BANK",
    "UNION BANK OF INDIA", "INDIAN BANK", "BANK OF INDIA LIMITED", "CENTRAL BANK OF INDIA",
    "INDIAN OVERSEAS BANK", "UCO BANK", "BANK OF MAHARASHTRA", "PUNJAB AND SIND BANK",
    "PUNJAB & SIND BANK", "LIFE INSURANCE CORPORATION OF INDIA",
}
STATES = dict(zip(
    "MH GJ DL WB TN TS TG KA HR RJ UP MP PB AP KL DH DN HP OD OR CH CG CT GA UK UT AS BR JH JK ML PY SK TR MN NL AR MZ AN LA".split(),
    ["Maharashtra", "Gujarat", "Delhi", "West Bengal", "Tamil Nadu", "Telangana", "Telangana", "Karnataka",
     "Haryana", "Rajasthan", "Uttar Pradesh", "Madhya Pradesh", "Punjab", "Andhra Pradesh", "Kerala",
     "Dadra and Nagar Haveli and Daman and Diu", "Dadra and Nagar Haveli and Daman and Diu", "Himachal Pradesh",
     "Odisha", "Odisha", "Chandigarh", "Chhattisgarh", "Chhattisgarh", "Goa", "Uttarakhand", "Uttarakhand",
     "Assam", "Bihar", "Jharkhand", "Jammu and Kashmir", "Meghalaya", "Puducherry", "Sikkim", "Tripura",
     "Manipur", "Nagaland", "Arunachal Pradesh", "Mizoram", "Andaman and Nicobar Islands", "Ladakh"]))
ACRONYMS = set("""HI AI IP ABM EIH ARC NRE APL SBI TCI ITC PAR ABS DAM AKI TIL IVP AGE BEW EKI KSE ACC AMD ACE UFO
ICICI GEM TBO AKG CES AIA MEP MRO ABC REC TBI AMC NIS SAW HEG MIL GIC GRE AVG AYM AVT NEC ITL AGS UTI CMI VIP ADF IRM LIC CIE
ICA HMA ATC EFC MEC EMS IBL AWL UPL PIL EPL ITI SIS WEP IOL KEC KEI BSE WAA IRB HLE EPC CIL RHI ABB ADC AAA CEE ERP IAG
APM EPW AJC MIC AMS DRA GEI TAI ABG ACS RIR KPI ASM PBA HEC AIK IFB ERA NIIT IIFL SBEC IKIO LEEL SEPC IPCA HVAX CELL
BEML CEAT IFCI POCL RACL KPIT CESC WPIL OCCL ESAF RNFI ARSS GOCL PPAP MOIL SKIL GAIL AVSL NACL MIRC IDFC UCAL IFGL IDBI
MTAR VVIP BASF NIBE RKEC RNIT GACM ICRA OBCL OSFM MCON SRIT ARCL UCO SMC II III IV VI VII UAE USA TV""".split()) - {"CELL", "SAW", "DAM", "ACE", "GEM", "AGE", "PAR"}
SMALL = {"and", "of", "the", "for", "in", "to", "on", "at"}
WORDS = {"LTD", "DR", "MR", "SHRI", "SRI", "SHREE", "SHRY", "MY", "BY", "DRY", "SKY", "FLY", "LYNX", "PVT", "GYM", "TRY"}

def word(w, first):
    if w == "LTD":
        return "Limited"
    if w.lower() in SMALL and not first:
        return w.lower()
    if w in ACRONYMS or len(w) == 1 or (not re.search("[AEIOUY]", w) and w not in WORDS):
        return w
    return w.capitalize()

def title(name):
    name = re.sub(r"\s+", " ", name).strip().rstrip(".")
    if not name.isupper():
        return re.sub(r"\bLtd\b\.?$", "Limited", name)
    out = re.sub(r"[A-Z]+", lambda m: word(m[0], m.start() == 0), name)
    return re.sub(r"(['’])S\b", r"\1s", out)

def main():
    csv.field_size_limit(10**9)
    rows = csv.reader(sys.stdin)
    at = {n: i for i, n in enumerate(next(rows))}
    get = lambda r, k: r[at[k]].strip()
    found = {}
    for r in rows:
        if r[at["Entity.LegalAddress.Country"]] != "IN" or get(r, "Entity.EntityStatus") != "ACTIVE":
            continue
        ids = [get(r, k).upper().replace(" ", "") for k in (
            "Entity.RegistrationAuthority.RegistrationAuthorityEntityID",
            "Registration.ValidationAuthority.ValidationAuthorityEntityID")]
        cin = next((i for i in ids if CIN.match(i)), "")
        name = get(r, "Entity.LegalName")
        if not cin and name.upper() not in STATUTORY:
            continue
        city = get(r, "Entity.LegalAddress.City")
        state = STATES.get(get(r, "Entity.LegalAddress.Region")[-2:], "")
        found.setdefault(cin or name.upper(), [title(name), cin, title(city.upper()), state, get(r, "LEI")])
    items = sorted(found.values(), key=lambda c: c[0].lower())
    path = pathlib.Path(__file__).parent.parent / "apps/web/lib/listed-companies.json"
    body = ",\n".join(json.dumps(i, ensure_ascii=False) for i in items)
    path.write_text('{"asOf":"%s","companies":[\n%s\n]}\n' % (sys.argv[1], body))
    print(len(items), "companies")

main()
