#ifndef MANEJO_FILESYSTEM_H
#define MANEJO_FILESYSTEM_H

#include "mbed.h"
#include "LittleFileSystem.h"

#define FORCE_REFORMAT false //Evito que formatee la memoria

int montarFileSystem(LittleFileSystem *,BlockDevice **);
int desmontarFileSystem(LittleFileSystem *);
int initBlockDevice(BlockDevice *);
int desinitBlockDevice(BlockDevice *);
int erase(BlockDevice *);
bool statusSD(BlockDevice *);

#endif
