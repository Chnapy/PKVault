# 0 - Considérations techniques

Iris Vault fonctionne sur Windows & Linux pour sa version desktop. Une version Steamdeck existe (flatpak).

A l'instar de PKHeX, Iris Vault dépend de .NET 10 pour fonctionner. L'application étant multi-plateforme et basée sur des technologies web, Iris Vault dépend également de controles web dépendant de l'OS utilisé:

- WebView2 pour Windows,
- WebKitGTK+2 pour Linux,
- WKWebView pour Mac

L'app est conçue pour une utilisation sur un écran avec taille minimum de 1280x800 (résolution de SteamDeck), avec un support clavier/souris et gamepad.

## Fichiers manipulés

Sur Windows, Iris Vault manipule ses propres fichiers et dossiers, à son niveau.
Il est d'ailleurs recommandé de placer l'executable Iris Vault.exe dans un dossier dédié.

Sur Linux, le dossier utilisé est l'un d'eux:

- `/home/$USER/Documents/irisvault`
- `/home/$USER/.var/app/io.github.kaoresactra.irisvault/data` - pour le fichier flatpak

Vous trouverez les fichiers suivant:

- `config/irisvault.json` - Le fichier de configuration de Iris Vault
- `storage/` - Dossier pour les fichiers PK des pokémons stockés (exemple: `storage/3/0132 - DITTO - xxxxx.pk3`)
- `db/` - Dossier pour les données Iris Vault
- `backup/` - Dossier pour les backups (format `.zip` standard)
- `logs/` - Dossier pour les logs, utiles pour le débugguage

Au delà de ces fichiers, les sauvegardes que vous renseignez seront également manipulées.
