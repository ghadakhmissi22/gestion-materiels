-- CreateTable
CREATE TABLE `Materiels` (
    `id` VARCHAR(191) NOT NULL,
    `Nom` VARCHAR(191) NOT NULL,
    `Serial_Number` VARCHAR(191) NULL,
    `id_type` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Materiels_Serial_Number_key`(`Serial_Number`),
    INDEX `Materiels_id_type_idx`(`id_type`),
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

-- AddForeignKey
ALTER TABLE `Materiels` ADD CONSTRAINT `Materiels_id_type_fkey` FOREIGN KEY (`id_type`) REFERENCES `TypeMat`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
