
#include "Manejo_Filesystem.h"
#include <cstdio>

/**
*   @brief Metodo para borrar todo el contenido de la sd(en teoria)
*
*   @param **bd:puntero a objeto BlockDevice
*/
/*void erase(BlockDevice *bd) {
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
}*/


/**
*   @brief Metodo para montar el filesystem de la memoria sd(no se reformatea la sd por las dudas)
*
*   @param *fs: Puntero a objeto LittleFileSystem
*   @param **bd:puntero a objeto BlockDevice *bd
*
*   @return Retorna un 1 si esta todo bien caso contrario retorna un 0
*/
int montarFileSystem(FileSystem *fs,BlockDevice **bd){
    printf("\nMontando el filesystem...");
    fflush(stdout);
    int err = fs->mount(*bd);
    printf("%s\n", (err ? "Fail :(" : "OK"));
    if (err || FORCE_REFORMAT) { //Reformatear si no podemos montar el sistema de archivos o si esta en verdadero la macro FORCE_REFORMAT
        printf("Formateando... ");
        fflush(stdout);
        err = fs->reformat(*bd);
        printf("%s\n", (err ? "Fail :(" : "OK"));
        //if (err) error("error: %s (%d)\n", strerror(-err), err); //este error me termina el programa
    }
    err= err<0? 0:1; //Tratamiento basico de error si err es menor a cero se pone en cero e indica que hubo un error caso contrario vale 1 y esta todo ok
    return err;
}

/**
*   @brief Metodo para desmontar el filesystem de la memoria sd
*
*   @param *fs: Puntero a objeto LittleFileSystem
*
*   @return Retorna un 1 si esta todo bien caso contrario retorna un 0
*/
int desmontarFileSystem(FileSystem *fs){
    printf("Desmontando... ");
    fflush(stdout);
    int err = fs->unmount();
    printf("%s\n", (err < 0 ? "Fail :(" : "OK"));
    err= err<0? 0:1; //Tratamiento basico de error si err es menor a cero se pone en cero e indica que hubo un error caso contrario vale 1 y esta todo ok
    return err;
}


/**
*   @brief Metodo para inicializar BlockDevice
*
*   @param **bd:puntero a objeto BlockDevice
*/
int initBlockDevice(BlockDevice *bd) {
    printf("\nInitializing the block device... ");
    fflush(stdout);
    int err = bd->init();
    printf("%s\n", (err ? "Fail :(" : "OK"));
    //if (err) error("error: %s (%d)\n", strerror(-err), err);
    return err;
}


/**
*   @brief Metodo para desiinicializar BlockDevice
*
*   @param **bd:puntero a objeto BlockDevice
*/
int desinitBlockDevice(BlockDevice *bd) {
    int err;
    printf("\nDeinitializing the block device... ");
    fflush(stdout);
    err = bd->deinit();
    printf("%s\n", (err ? "Fail :(" : "OK"));
    //if (err) error("error: %s (%d)\n", strerror(-err), err);
    return err;
}

/**
*   @brief Metodo para borrar todo un BlockDevice
*
*   @param **bd:puntero a objeto BlockDevice
*/
int erase(BlockDevice *bd) {
    int err;
    printf("Erasing the block device... ");
    fflush(stdout);
    err = bd->erase(0, bd->size());
    printf("%s\n", (err ? "Fail :(" : "OK"));
    //if (err) error("error: %s (%d)\n", strerror(-err), err);
    return err;
}

/**
*   @brief Metodo que comprueba si una sd podria o no estar conectada
*
*   @param bd: Puntero al BlockDevice utilizado
*
*   @return Booleano que si se detecto sd es un true(1) y sino un false(0)
*/
bool statusSD(BlockDevice *bd){
    bool flag=false;
    int count=0;
    char buffer[bd->get_program_size()];
    memset(buffer, 0, sizeof(buffer));
    if(bd->size()==0) return false; //De esta manera si de entrada es cero no pasa por el for de 1000 vueltas
    for(int i=0;i<1000;i++){
        if(bd->read(buffer, i*10000, sizeof(buffer))>=0) count++; //i*10000: entre cada bloque que compruebo hay 10000 bloques de distancia
        memset(buffer, 0, sizeof(buffer));
    }
    flag = count>1 ? true:false; //Con esto ya se que si hay una sd o por lo menos una alta probabilidad de que si hay una sd conectada
    return flag;
}