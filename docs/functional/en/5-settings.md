# 5 - Settings & Backups

The settings and backups page allows you to determine certain global parameters for the entire application.

You can provide the location of your saves, either by specifying the file paths directly, or by providing folder paths.
The saves will then be read directly by Iris Vault, without copying or moving them.

Once the session is validated, actions affecting saves modify the save files directly. Thus save manipulation can be done without having to move your files.

Language change impacts the display as well as the language used to display static pokémon data (species name, types, moves, etc).
Language change does not impact the language of your saves.

External pokémon files (`.pk3`, `.pa9`, etc) can be used from outside Iris Vault environment.
You can provide multiple paths of files and folders targeting them.
Iris Vault will read them at each launch, and create pokémons variants, banks and boxes reflecting file structure of these external files.

Advanced parameters: you can change several paths used by default, defined in [Technical Considerations](./0-technical.md#files-manipulated).

## Backups

Iris Vault prevents any data loss through a backup system: before any file manipulation a full backup is created. Thus all data managed by Iris Vault can be restored at any time.

Each backup contains the following data:

- Iris Vault storage, including all PK files, as well as banks and boxes
- all saves according to the locations defined in the settings

Backups follow the `.zip` format, and can therefore be opened even outside of Iris Vault.

From Iris Vault, each backup can be restored, replacing the current files with the backup content. Before restoration a backup is created.
