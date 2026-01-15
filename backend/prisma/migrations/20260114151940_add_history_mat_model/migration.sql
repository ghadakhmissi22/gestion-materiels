-- CreateTable
CREATE TABLE `HistoryMat` (
    `id` VARCHAR(191) NOT NULL,
    `id_personne` VARCHAR(191) NOT NULL,
    `id_materiel` VARCHAR(191) NOT NULL,
    `date_reception` DATETIME(3) NOT NULL,
    `date_retour` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `HistoryMat_id_personne_idx`(`id_personne`),
    INDEX `HistoryMat_id_materiel_idx`(`id_materiel`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Material` ADD CONSTRAINT `Material_assignedToId_fkey` FOREIGN KEY (`assignedToId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `History` ADD CONSTRAINT `History_materialId_fkey` FOREIGN KEY (`materialId`) REFERENCES `Material`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `History` ADD CONSTRAINT `History_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Departement` ADD CONSTRAINT `Departement_id_corge_fkey` FOREIGN KEY (`id_corge`) REFERENCES `Corge`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Division` ADD CONSTRAINT `Division_id_departement_fkey` FOREIGN KEY (`id_departement`) REFERENCES `Departement`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Personne` ADD CONSTRAINT `Personne_id_division_fkey` FOREIGN KEY (`id_division`) REFERENCES `Division`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `HistoryMat` ADD CONSTRAINT `HistoryMat_id_personne_fkey` FOREIGN KEY (`id_personne`) REFERENCES `Personne`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `HistoryMat` ADD CONSTRAINT `HistoryMat_id_materiel_fkey` FOREIGN KEY (`id_materiel`) REFERENCES `Material`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
