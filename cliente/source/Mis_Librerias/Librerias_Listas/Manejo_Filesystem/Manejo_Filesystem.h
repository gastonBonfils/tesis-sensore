#ifndef MANEJO_FILESYSTEM_H
#define MANEJO_FILESYSTEM_H

#include "mbed.h"
#include "LittleFileSystem.h"

#define FORCE_REFORMAT false //Evito que formatee la memoria

void erase(BlockDevice *);
void montarFileSystem(LittleFileSystem *,BlockDevice **);
void desmontarFileSystem(LittleFileSystem *);

#endif
