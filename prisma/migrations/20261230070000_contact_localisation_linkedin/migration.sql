-- AlterTable
ALTER TABLE `contact` ADD COLUMN `linkedin` VARCHAR(191) NULL,
    ADD COLUMN `localisation` VARCHAR(191) NULL;

-- Valeurs affichées jusqu'ici par le code
UPDATE `contact` SET
    `localisation` = 'Juvisy-sur-Orge (91), mobile sur toute la France',
    `linkedin` = 'https://www.linkedin.com/in/madani-houssem'
WHERE `email` = 'madanihoussem98@gmail.com';
