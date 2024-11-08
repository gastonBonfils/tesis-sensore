#include "mbed.h"
#include "LittleFileSystem.h"
//#include "Manejo_Filesystem.cpp"

#define FORCE_REFORMAT false //Evito que formatee la memoria

void erase(BlockDevice *);
void montarFileSystem(LittleFileSystem *,BlockDevice **);
void desmontarFileSystem(LittleFileSystem *);
