-- An emulated game becomes a common one: its emulator is the launcher, and the ROM goes into the arguments.
-- The columns gameType and emulator, and the ones of account, stay as they were and are no longer read.
WITH emulated AS (
    SELECT
        items.id,
        COALESCE(items.launcher, '') AS rom,
        COALESCE(items.emulator, '') AS own,
        COALESCE(NULLIF(items.emulator, ''), account.emulator, '') AS program,
        COALESCE(items.launcherArgs, '') AS ownArgs,
        COALESCE(NULLIF(items.launcherArgs, ''), NULLIF(account.emulatorArgs, ''), '{rom}') AS args
    FROM items
    LEFT JOIN account ON account.id = 1
    WHERE items.domain = 'games' AND items.gameType = 'Emulated'
),
measured AS (
    SELECT
        *,
        instr(args, '{rom}') AS place,
        substr(args, 1, max(instr(args, '{rom}') - 1, 0)) AS head
    FROM emulated
)
UPDATE items SET
    launcher = CASE WHEN measured.rom = '' THEN measured.own ELSE measured.program END,
    launcherArgs = CASE
        WHEN measured.rom = ''
            THEN trim(replace(replace(measured.ownArgs, '"{rom}"', ''), '{rom}', ''))
        WHEN measured.place = 0
            THEN measured.args || ' "' || measured.rom || '"'
        WHEN (length(measured.head) - length(replace(measured.head, '"', ''))) % 2 = 1
            THEN replace(measured.args, '{rom}', measured.rom)
        ELSE replace(measured.args, '{rom}', '"' || measured.rom || '"')
    END
FROM measured
WHERE items.id = measured.id;
