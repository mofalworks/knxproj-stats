# knxproj-stats — 6 Hidden ETS4/ETS5/ETS6 `.knxproj` XML & TP1 Physics Pitfalls

Zero-dependency local Node.js CLI counter for exported KNX `.knxproj` archives (MIT License), accompanied by field engineering notes from testing **1,684 KNX archives** (`327` real ETS4/ETS5/ETS6 `.knxproj` projects across XML schemas `project/11` to `project/24`, `295` `.knxprod` manufacturer catalogs, and `1,062` fault-injection vectors).

---

## Why Naive `.knxproj` Scripts & Spreadsheets Miscount Switchgear Panels

### 1. Bus Power Supply (`@IsPowerSupply="true"`) Current Polarity Inversion
In manufacturer `Hardware.xml` catalogs, choked KNX power supplies (`320 mA`, `640 mA`, `1280 mA`) frequently store their **rated output capacity** inside `@BusCurrent`. Summing `@BusCurrent` across `<DeviceInstance>` nodes without filtering `Hardware.@IsPowerSupply == "true"` falsely flags healthy TP1 segments as overloaded.

### 2. Worked Physics Case: When a "Valid" 58-Device Line Fails Under Load
Standard solid-copper `J-Y(St)Y 2x2x0.8 mm` KNX bus cable exhibits a loop resistance of `73.2 Ohm/km` (`0.0732 Ohm/m`) at `20 °C`, rising with temperature (`alpha_Cu = 0.00393 /K`).
- At `45 °C` conduit/ceiling ambient: `R_loop(45 °C) = 0.0732 * (1 + 0.00393 * 25) = 0.08039 Ohm/m`.
- On a `220 m` run carrying `490 mA`: `DeltaV = 0.490 A * 220 m * 0.08039 Ohm/m = 8.67 V`.
- From a `28.0 V` loaded choked PSU output, remote bus voltage drops to **`19.33 V`** — below the **`21.0 V`** KNX TP1 transceiver floor (`EN 50090-9-1`), causing intermittent remote actuator resets after plastering even though total cable length is well under `350 m`.

### 3. Flush Wall Sensors Inflate DIN-35 Cabinet Quotes by 30–45%
Room controllers, push-buttons, and ceiling presence sensors (`@IsRailMounted="false"` or `WidthInMillimeter < 17.5`) draw TP1 bus current (`mA`) and count toward the 64-device segment limit, **but occupy `0.0 TE` on the DIN 43880 TH35 rail** and dissipate `0 W` inside the switchgear enclosure.

### 4. ETS6 `<Segment>` Nodes vs. Legacy Flat-Line Repeaters
ETS6 (`knx.org/xml/project/21..24`) nests physical `<Segment>` elements inside `<Line>`, each with its own PSU and 64-transceiver budget, whereas ETS4/ETS5 flat lines partition repeaters across `[0..63]`, `[64..127]`, `[128..191]`, and `[192..255]`.

### 5. Three-Tier `ComObject` Flag (`K/L/S/Ü/A`) & APDU Bit-Width Inheritance
`<ComObjectInstanceRef>` in `0.xml` serializes only attributes overridden in ETS. Effective flags (`C/R/W/T/U`) and `ObjectSize` (`1 bit` to `14 bytes`) must be resolved in cascade: `ComObjectInstanceRef -> ComObjectRef -> ComObject`. Multiple `L/R` (Read-respond) flags on one Group Address or `C+U` (`K+A`) loops on actuator inputs silently flood a `9,600 bps` TP1 line (`~40–50 telegrams/s` ceiling).

### 6. `RouteAll` Line Couplers & Mixed KNX Data Secure Group Addresses
Leaving a line coupler with `Filter group telegrams` disabled turns multi-line buildings into a single broadcast domain, while mixing `AES-128 CCM` Data Secure sensors with non-Secure couplers or actuators on one Group Address causes silent runtime telegram rejection.

---

## Quick Local CLI Usage (100% Offline, Node 18+)

```bash
git clone https://github.com/mofalworks/knxproj-stats.git
cd knxproj-stats
node knxproj-stats.mjs ./project-export.knxproj
```

Outputs local archive entry counts, `<DeviceInstance>` count, `<GroupAddress>` count, and detects whether ETS password encryption (`P-XXXX.zip` AES-256 / ZipCrypto) is enabled — zero npm dependencies, zero network calls.

---

## Browser-Local Full 8-Gate Pre-Commissioning & DIN-35 Panel Verifier

When you need full deterministic verification prior to panel assembly — including **in-browser RAM unlocking of password-protected `P-XXXX.zip` archives** (via W3C WebCrypto, `0 B` uploaded), temperature-corrected `73.2 Ohm/km` loop drop per line, `IEC TR 60890` enclosure thermal rise with `18 mm` DIN spacers, 18-column distributor BOM auto-upgrades (`DACH IDS` / `TME` / `Voltus` / `Intl EN`), `1:1 18 mm` Brother/Brady/Phoenix thermal label strips, and `Ed25519`-signed Pre-Commissioning Certificates:

- **Live Browser Workspace (Free Local Pre-Check & Open Sample Deliverables):** [https://knxpreflight.com](https://knxpreflight.com)

### Complimentary Evaluation Pass for Practicing KNX Integrators & Switchgear Builders
We reserved **15 complimentary 100% full-certificate evaluation vouchers** for practicing KNX system integrators, MEP consultants, and switchgear panel workshops testing on active ETS4/ETS5/ETS6 projects.
To request a voucher code, email **[support@knxpreflight.com](mailto:support@knxpreflight.com?subject=Founding%20Integrator%20Evaluation%20Pass%20Request)** with your **ETS version** and **approximate TP1 line count** (no `.knxproj` file upload required).
