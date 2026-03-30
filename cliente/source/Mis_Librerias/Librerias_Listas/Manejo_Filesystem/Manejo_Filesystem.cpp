/**
*   @file Manejo FileSystem.cpp
*   @brief  Libreria para el manejo del filesystem
*   @details Esta libreria fue creada para implementa protocolos a la hora de interactuar con el filesystem de mbed para mayor robustes
*   @author Ignacion Montamat - Singls Andrés Matías
*   @version 2.0
*   @date   2024/08/14 
*/
#include "Manejo_Filesystem.h"
#include <cstdio>

/**
*   @brief Metodo para montar el filesystem de la memoria sd(no se reformatea la sd por las dudas)
*
*   @param *fs: Puntero a objeto LittleFileSystem u objeto FileSystem 
*   @param *bd: Puntero a objeto BlockDevice *bd
*
*   @return Retorna un 1 si esta todo bien caso contrario retorna un 0
*/
int montarFileSystem(FileSystem *fs,BlockDevice *bd){
    printf("\nMontando el filesystem...");
    fflush(stdout);
    int err = fs->mount(bd);
    printf("%s\n", (err ? "Fail :(" : "OK"));
    if (err || FORCE_REFORMAT) { //Reformatear si no podemos montar el sistema de archivos o si esta en verdadero la macro FORCE_REFORMAT
        printf("Formateando... ");
        fflush(stdout);
        err = fs->reformat(bd);
        printf("%s\n", (err ? "Fail :(" : "OK"));
        //if (err) error("error: %s (%d)\n", strerror(-err), err); //este error me termina el programa
    }
    err= err<0? err:0; //Tratamiento basico de error, si err es menor a cero envio el mensaje de err sino lo pongo a cero indicando que todo esta bien
    return err;
}

/**
*   @brief Metodo para desmontar el filesystem de la memoria sd
*
*   @param *fs: Puntero a objeto LittleFileSystem u objeto FileSystem 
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
*   @param *bd: Puntero a objeto BlockDevice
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
*   @return devuelve un 0 en caso de exito y un 1 en caso de algun error
*/
bool statusSD(BlockDevice *bd){
    bool noDisp=true;
    int count=0;
    int check = bd->init();
    char buffer[bd->get_program_size()];
    memset(buffer, 0, sizeof(buffer));
    if(bd->size()==0) return true; //De esta manera si de entrada es cero no pasa por el for de 1000 vueltas
    for(int i=0;i<1000;i++){
        if(bd->read(buffer, i*10000, sizeof(buffer))>=0) count++; //i*10000: entre cada bloque que compruebo hay 10000 bloques de distancia
        memset(buffer, 0, sizeof(buffer));
    }
    noDisp = count>1 ? false:true; //Con esto ya se que si hay una sd o por lo menos una alta probabilidad de que si hay una sd conectada
    return noDisp;
}

bool isSdAvailable(BlockDevice *bd) {
    if (bd->init() != 0) {
        printf("Init distinto de 0\n");
        return false;
    }

    bd_size_t size = bd->size();
    if (size == 0) {
        bd->deinit();
        printf("size igual a 0\n");
        return false;
    }

    bd_size_t read_size = bd->get_read_size();
    char buffer[read_size];

    if (bd->read(buffer, 0, read_size) != 0) {
        bd->deinit();
        printf("el read distinto de 0\n");
        return false;
    }

    bd->deinit();
    return true;
}