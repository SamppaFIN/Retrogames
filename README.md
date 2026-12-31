# Retrogames

Pelikatalogi: vanhat Replitillä tehdyt selainpelit uusina kännykkäversioina ja niiden rinnalla kokonaan uusia retropelejä.

Pelaa: https://samppafin.github.io/Retrogames/

| Peli | Kansio | Alkuperäinen |
| --- | --- | --- |
| Avaruustaksi | `avaruustaksi/` | SpaceTaxiTycoon |
| Lovekanoid | `lovekanoid/` | LovelyHenkka |
| Loikkari | `loikkari/` | JetsonHopper |
| Löylynlyömä | `loylynlyoma/` | uusi peli |
| Revontuli | `revontuli/` | uusi peli |
| Räsymatto | `rasymatto/` | WilliamTetris (idea) |
| Jokkis | `jokkis/` | Uusi peli, romuralli ylhäältä kuvattuna |
| Lumisota | `lumisota/` | Uusi peli, ylöspäin etenevä lumitaistelu |
| Yökissa | `yokissa/` | Uusi peli, huoneiden tutkimista kelloa vastaan |
| Hyttyskesä | `hyttyskesa/` | Uusi peli, sokkelotaistelu parvea vastaan |
| Kurkiaura | `kurkiaura/` | Uusi peli, nopea lento panssarilaivojen yllä |
| Suopallo | `suopallo/` | Uusi peli, suojalkapallo ylhäältä kuvattuna |
| Punainen nappi | `punainennappi/` | Nuclear War (Amiga, 1989), pelin kulku ohjekirjan mukaan, nimet ja ulkoasu omia |
| Kauppala | `kauppala/` | SimCity (1989), pelin kulku ohjekirjan mukaan, nimet ja ulkoasu omia |
| Autopatruuna | `autopatruuna/` | Detroit (1993), pelin kulku ohjekirjan mukaan, nimet ja ulkoasu omia |
| Ratapohatta | `ratapohatta/` | Railroad Tycoon (1990), pelin kulku ohjeiden mukaan, nimet ja ulkoasu omia |
| Hiidenkirnu | `hiidenkirnu/` | Dungeon Master (1987), pelin kulku oppaiden mukaan, nimet, kerrokset ja ulkoasu omia |
| Takapihan sota | `takapiha/` | Cannon Fodder (1993), pelin kulku ohjekirjan mukaan, nimet, kentät ja ulkoasu omia |
| Hopeakuula | `hopeakuula/` | Pinball Dreams ja Pinball Fantasies (1992), pelin kulku ohjekirjojen mukaan, pöydät, nimet ja ulkoasu omia |
| Nelostie | `nelostie/` | Lotus Turbo Challenge 2 (1991), pelin kulku kuvausten mukaan, tie, autot, nimet ja ulkoasu omia |
| Jään alla | `jaanalla/` | Out of This World / Another World (1991), kerrontatapa alkuperäisen mukaan, tarina, maailma, hahmot ja ulkoasu omia |
| Paukkumaissi | `paukkumaissi/` | Dyna Blaster (Bomberman, 1990–91), pelin kulku alkuperäisen mukaan, hahmot, viholliset, nimet ja ulkoasu omia |
| Laiturikarate | `laiturikarate/` | International Karate + (1987), pistelasku ja liikkeet alkuperäisen mukaan, ohjaus puhelimelle, hahmot, paikka ja ulkoasu omia |
| Kutita Perttiä | `kutitaperttia/` | Oma idea: etsi yksi samannäköisten eläinten laumasta |
| Saluunapokeri | `saluunapokeri/` | Uusi peli, Texas hold'em villissä lännessä; vastustajien äly on tiedostossa `aly.js` |
| Kp9 | `kp9/` | Uusi peli, revontuliralli Jokkiksen, Wacky Wheelsin ja Mario Kartin hengessä; 3D WebGL 2:lla, ohjaus kallistamalla |

## Rakenne

- `index.html` on katalogi. Pelit luetellaan sen `GAMES`-taulukossa.
- Jokainen peli on omassa kansiossaan: `index.html`, `kuva.jpg` (katalogin kuva), kuvakkeet ja `manifest.webmanifest`.
- Pelit ovat yhden tiedoston HTML:ää, canvasia ja WebAudiota. Käännösvaihetta tai riippuvuuksia ei ole.
- Ennätykset ja asetukset tallentuvat pelaajan selaimeen (`localStorage`).

## Kehitys

```sh
python3 -m http.server 8000
```

Push `main`-haaraan julkaisee sivuston GitHub Pagesiin (`.github/workflows/pages.yml`).

Uudemmat pelit jakavat rungon kansiossa `yhteiset/` (`kone.js`: ruudut, tallennus, ääni ja kosketusohjaus, `kone.css`: ulkoasupohja). Säännöt ja grafiikka ovat kunkin pelin omassa `index.html`-tiedostossa.
