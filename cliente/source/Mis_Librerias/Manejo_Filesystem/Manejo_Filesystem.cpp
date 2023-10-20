
#include "Manejo_Filesystem.h"

/**
*   @brief Metodo para borrar todo el contenido de la sd(en teoria)
*
*   @param **bd:puntero a objeto BlockDevice
*/
void erase(BlockDevice *bd) {
    printf("Initializing the block device... ");
    fflush(stdout);
    int err = bd->init();
    printf("%s\n", (err ? "Fail :(" : "OK"));
    if (err) {
        error("error: %s (%d)\n", strerror(-err), err);
    }

    printf("Erasing the block device... ");
    fflush(stdout);
    err = bd->erase(0, bd->size());
    printf("%s\n", (err ? "Fail :(" : "OK"));
    if (err) {
        error("error: %s (%d)\n", strerror(-err), err);
    }

    printf("Deinitializing the block device... ");
    fflush(stdout);
    err = bd->deinit();
    printf("%s\n", (err ? "Fail :(" : "OK"));
    if (err) {
        error("error: %s (%d)\n", strerror(-err), err);
    }
}


/**
*   @brief Metodo para montar el filesystem de la memoria sd
*
*   @param *fs: Puntero a objeto LittleFileSystem
*   @param **bd:puntero a objeto BlockDevice *bd
*/
void montarFileSystem(LittleFileSystem *fs,BlockDevice **bd){
    printf("Montando el filesystem...");
    fflush(stdout);
    int err = fs->mount(*bd);
    printf("%s\n", (err ? "Fail :(" : "OK"));
    if (err || FORCE_REFORMAT) {//Reformatear si no podemos montar el sistema de archivos o si esta en verdadero la macro FORCE_REFORMAT
        printf("Formateando... ");
        fflush(stdout);
        err = fs->reformat(*bd);
        printf("%s\n", (err ? "Fail :(" : "OK"));
        if (err) error("error: %s (%d)\n", strerror(-err), err);
    }
}

/**
*   @brief Metodo para desmontar el filesystem de la memoria sd
*
*   @param *fs: Puntero a objeto LittleFileSystem
*/
void desmontarFileSystem(LittleFileSystem *fs){
    printf("Desmontando... ");
    fflush(stdout);
    int err = fs->unmount();
    printf("%s\n", (err < 0 ? "Fail :(" : "OK"));
    if (err < 0) error("error: %s (%d)\n", strerror(-err), err);
}